#!/usr/bin/env node
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const handlers = require('./action_handlers.cjs');

const REG_PATH = path.join(__dirname, 'nanobot_registry.json');
const REG_ARCHIVE_PATH = path.join(__dirname, 'nanobot_registry_archive.json');
const PILLARS_PATH = path.join(__dirname, 'pillars.json');

function ensureRegistry(){
  if (!fs.existsSync(REG_PATH)) fs.writeFileSync(REG_PATH, JSON.stringify([], null, 2));
}

function readRegistry(){ ensureRegistry(); const txt = fs.readFileSync(REG_PATH,'utf8')||'[]'; const clean = txt.replace(/^\uFEFF/, ''); return JSON.parse(clean); }
function writeRegistry(arr){ fs.writeFileSync(REG_PATH, JSON.stringify(arr, null, 2), 'utf8'); }

function ensureArchive(){ if (!fs.existsSync(REG_ARCHIVE_PATH)) fs.writeFileSync(REG_ARCHIVE_PATH, JSON.stringify([], null, 2)); }
function readArchive(){ ensureArchive(); const txt = fs.readFileSync(REG_ARCHIVE_PATH,'utf8')||'[]'; const clean = txt.replace(/^\uFEFF/, ''); return JSON.parse(clean); }
function writeArchive(arr){ fs.writeFileSync(REG_ARCHIVE_PATH, JSON.stringify(arr, null, 2), 'utf8'); }

function pidExists(pid){
  try{ process.kill(pid, 0); return true; }catch(e){ return false; }
}

function pruneRegistry(){
  ensureRegistry(); ensureArchive();
  const arr = readRegistry();
  const live = [];
  const archived = readArchive();
  for (const e of arr){
    if (e && e.pid && pidExists(e.pid)){
      live.push(e);
    } else {
      archived.push(Object.assign({}, e, { archivedAt: Date.now() }));
    }
  }
  writeRegistry(live);
  writeArchive(archived);
  return { pruned: arr.length - live.length, liveCount: live.length };
}

function loadPillars(){
  try{
    if (!fs.existsSync(PILLARS_PATH)) return null;
    const txt = fs.readFileSync(PILLARS_PATH,'utf8')||'{}';
    const clean = txt.replace(/^\uFEFF/, '');
    return JSON.parse(clean);
  }catch(e){ return null; }
}

function generatePlan({ incident='general', priority= 'high' } = {}){
  const pillarsDoc = loadPillars();
  const pillars = (pillarsDoc && pillarsDoc.pillars) ? pillarsDoc.pillars : {};
  const plan = [];
  // heuristic: combine troubleshooting + healing + optimization depending on incident
  const order = ['troubleshooting','healing','optimization','scaling','knowledge'];
  for (const key of order){
    if (pillars[key]){
      for (const step of pillars[key]){
        plan.push({ pillar: key, step, confidence: 0.9 });
      }
    }
  }
  return { incident, priority, createdAt: Date.now(), plan };
}

function assignPlanToBot(botId, planObj){
  const arr = readRegistry();
  const idx = arr.findIndex(x=>String(x.id)===String(botId));
  if (idx===-1) return false;
  arr[idx].assignedPlan = planObj;
  writeRegistry(arr);
  return true;
}

function markPlanComplete(botId){
  const arr = readRegistry();
  const idx = arr.findIndex(x=>String(x.id)===String(botId));
  if (idx===-1) return false;
  arr[idx].assignedPlan = Object.assign({}, arr[idx].assignedPlan || {}, { completedAt: Date.now() });
  writeRegistry(arr);
  return true;
}

function spawnDetached(command, args, outLog, errLog){
  const out = fs.openSync(outLog, 'a');
  const err = fs.openSync(errLog, 'a');
  const child = spawn(command, args, { detached: true, stdio: ['ignore', out, err], windowsHide: true });
  child.unref();
  return child.pid;
}

function registerBot({ id, name, pid, createdAt, config }){
  const arr = readRegistry();
  arr.push({ id, name, pid, createdAt, config });
  writeRegistry(arr);
}

function listBots(){ return readRegistry(); }

// export prune and registry helpers - final export is at bottom to include all functions

function spawnBot({ name='bot', spawnChildren=0, extraConfig={} } = {}){
  ensureRegistry();
  const id = Date.now();
  const outLog = path.join(__dirname, `nanobot_${id}.stdout.log`);
  const errLog = path.join(__dirname, `nanobot_${id}.stderr.log`);
  const cfg = { id, name, spawnChildren, extraConfig };
  const args = ['tools/nanobot_worker.cjs', JSON.stringify(cfg)];
  const pid = spawnDetached('node', args, outLog, errLog);
  registerBot({ id, name, pid, createdAt: Date.now(), config: cfg });
  // optionally spawn children immediately
  if (spawnChildren && Number(spawnChildren) > 0){
    for (let i=0;i<spawnChildren;i++){
      const childName = `${name}-child-${i+1}`;
      spawnBot({ name: childName, spawnChildren: 0, extraConfig: {} });
    }
  }
  return { id, pid, outLog, errLog };
}

function stopBotById(botId){
  const arr = readRegistry();
  const idx = arr.findIndex(x=>String(x.id)===String(botId));
  if (idx===-1) return false;
  const entry = arr[idx];
  try{ if (entry.pid) process.kill(entry.pid); }catch(e){}
  // prune registry after attempting to stop
  pruneRegistry();
  return true;
}

module.exports = { spawnBot, listBots, readRegistry, REG_PATH, pruneRegistry, readArchive, loadPillars, generatePlan, assignPlanToBot, markPlanComplete, stopBotById };

// simple CLI: node tools/nanobot_engine.cjs run <action> [jsonArg]
if (require.main===module){
  const argv = process.argv.slice(2);
  if (argv[0] === 'run' && argv[1]){
    const action = argv[1];
    let ctx = {};
    try{ if (argv[2]) ctx = JSON.parse(argv[2]); }catch(e){}
    if (typeof handlers[action] === 'function'){
      const res = handlers[action](ctx);
      console.log(JSON.stringify(res, null, 2));
      process.exit(res && res.ok ? 0 : 1);
    } else {
      console.error('unknown action', action);
      process.exit(2);
    }
  }
}
