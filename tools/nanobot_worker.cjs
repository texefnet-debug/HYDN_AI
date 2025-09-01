#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE = __dirname;
const engine = require(path.join(__dirname, 'nanobot_engine.cjs'));
const GOLDEN_LOG = path.join(BASE, 'golden_logs.json');

function appendGolden(entry){
  let arr = [];
  try{ arr = fs.existsSync(GOLDEN_LOG) ? JSON.parse(fs.readFileSync(GOLDEN_LOG,'utf8')||'[]') : []; }catch(e){}
  arr.push(entry);
  fs.writeFileSync(GOLDEN_LOG, JSON.stringify(arr, null, 2), 'utf8');
}

function main(){
  const raw = process.argv[2];
  let cfg = {};
  try{ cfg = raw ? JSON.parse(raw) : {}; }catch(e){ cfg = {}; }
  const id = cfg.id || Date.now();
  const name = cfg.name || 'nanobot';
  const createdAt = Date.now();
  appendGolden({ id, name, createdAt, type: 'spawn', config: cfg });
  console.log(`nanobot worker started id=${id} name=${name}`);
  // simulate doing work: create a small JSON artifact
  const artifact = { id, name, doneAt: Date.now(), note: 'simulated artifact' };
  fs.writeFileSync(path.join(BASE, `nanobot_artifact_${id}.json`), JSON.stringify(artifact, null, 2), 'utf8');
  appendGolden({ id, name, type: 'artifact', path: `tools/nanobot_artifact_${id}.json`, time: Date.now() });
  // spawn a child worker if requested
  if (cfg.spawnChildren && cfg.spawnChildren > 0){
    for (let i=0;i<cfg.spawnChildren;i++){
      const childCfg = { id: `${id}-${i+1}`, name: `${name}-child-${i+1}`, spawnChildren: 0 };
      spawn(process.execPath, ['tools/nanobot_worker.cjs', JSON.stringify(childCfg)], { detached: true, stdio: 'ignore' }).unref();
      appendGolden({ id: `${id}-${i+1}`, parent: id, type: 'spawn-child', name: childCfg.name, time: Date.now() });
    }
  }
  // run until killed
  // Heartbeats are intentionally NOT persisted to `golden_logs.json` to avoid storage growth.
  // If needed, we can write ephemeral in-memory or rotated logs here.
  setInterval(()=>{
    try{ console.log(`nanobot heartbeat id=${id} time=${Date.now()}`); }catch(e){}
  }, 10_000);

  // fetch or generate a plan and assign to this bot
  let assigned = cfg.assignedPlan || engine.generatePlan({ incident: cfg.incident || 'general' });
  engine.assignPlanToBot(id, assigned);
  appendGolden({ id, name, type: 'plan-assigned', plan: assigned, time: Date.now() });

  // helper to execute a single step - simulates attempting a fix and succeeds randomly but retries until success
  const actionRegistry = require(path.join(__dirname,'action_registry.cjs'));
  const handlers = require(path.join(__dirname,'action_handlers.cjs'));

  async function executeStep(stepObj){
    const maxAttempts = 50; // keep trying until success or explicit stop
    let attempt = 0;
    while (true){
      attempt++;
      // check for external stop file to allow controlled shutdown
      const stopFile = path.join(BASE, `nanobot_stop_${id}`);
      if (fs.existsSync(stopFile)){
        appendGolden({ id, name, type: 'stopped', reason: 'external_stop_file', time: Date.now() });
        return false; // treat as not completed
      }
      // try to run a real handler if one exists for the step name
      let ok = false;
      let result = null;
      try{
        const actionName = (stepObj && stepObj.step) ? stepObj.step.replace(/\s+/g,'_') : null;
        if (actionName && actionRegistry.get(actionName)){
          // call the registered handler synchronously (handlers return {ok,..})
          result = actionRegistry.get(actionName)({ id, name, attempt, step: stepObj });
          ok = result && result.ok;
        } else {
          // fallback to probabilistic simulation
          const successChance = Math.min(0.95, 0.2 + attempt * 0.02);
          ok = Math.random() < successChance;
        }
      }catch(e){ ok = false; result = { err: String(e) }; }
      appendGolden({ id, name, type: 'step-attempt', step: stepObj, attempt, success: ok, result, time: Date.now() });
      if (ok) return true;
      // backoff before retry
      const backoff = Math.min(30_000, 500 * attempt);
      await new Promise(res => setTimeout(res, backoff));
      if (attempt >= maxAttempts){
        // escalate: write an escalation entry and continue trying (per requirement: never give up)
        appendGolden({ id, name, type: 'escalation', step: stepObj, attempt, time: Date.now() });
        // small pause then continue
        await new Promise(res => setTimeout(res, 5_000));
      }
    }
  }

  // execute the plan with a concurrency pool (32 workers) and never give up unless externally stopped
  (async ()=>{
    const plan = assigned && assigned.plan ? assigned.plan : [];
    const CONCURRENCY = 32;
    let idx = 0;
    const running = new Set();

    async function runNext(){
      if (idx >= plan.length) return;
      const stepObj = plan[idx++];
      const p = (async ()=>{
        const ok = await executeStep(stepObj);
        if (!ok) return false; // external stop
        appendGolden({ id, name, type: 'step-complete', step: stepObj, time: Date.now() });
        return true;
      })();
      running.add(p);
      p.then(()=> running.delete(p)).catch(()=> running.delete(p));
    }

    // fill initial pool
    for (let i=0;i<CONCURRENCY && i<plan.length;i++) await runNext();

    // continue filling as tasks complete
    while (running.size>0 || idx<plan.length){
      if (running.size < CONCURRENCY && idx < plan.length) await runNext();
      // small pause to avoid tight loop
      await new Promise(res => setTimeout(res, 200));
      // check external stop
      const stopFile = path.join(BASE, `nanobot_stop_${id}`);
      if (fs.existsSync(stopFile)) return gracefulExit(0);
    }

    // all done
    appendGolden({ id, name, type: 'plan-complete', time: Date.now() });
    try{ engine.markPlanComplete(id); }catch(e){}
  })();

  // on exit, write an archive entry into golden logs to indicate clean shutdown and prune registry
  function gracefulExit(code=0){
    try{
      appendGolden({ id, name, type: 'shutdown', time: Date.now(), exitCode: code });
    }catch(e){}
    try{
      if (engine && typeof engine.pruneRegistry === 'function') engine.pruneRegistry();
    }catch(e){}
    process.exit(code);
  }
  process.on('SIGTERM', ()=> gracefulExit(0));
  process.on('SIGINT', ()=> gracefulExit(0));
}

if (require.main===module) main();
