#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

function fetch(url, opts = {}){
  return new Promise((resolve, reject) => {
    try{
      const u = new URL(url);
      const lib = u.protocol === 'https:' ? https : http;
      const data = opts.body ? JSON.stringify(opts.body) : null;
  const headers = Object.assign({}, opts.headers || {});
  if (data && !headers['content-type'] && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
      if (data) headers['Content-Length'] = Buffer.byteLength(data);
      const r = lib.request({ method: opts.method || 'GET', hostname: u.hostname, port: u.port, path: u.pathname, headers }, res => {
        let b = '';
        res.on('data', c => b += c);
        res.on('end', () => {
          resolve({ ok: res.statusCode >=200 && res.statusCode < 300, status: res.statusCode, json: async ()=> JSON.parse(b), text: async ()=> b });
        });
      });
      // timeout to avoid hanging requests
      r.setTimeout(REQ_TIMEOUT_MS, () => {
        r.destroy(new Error('request-timeout'));
      });
      r.on('error', reject);
      if (data) r.write(data);
      r.end();
    }catch(e){ reject(e); }
  });
}
const rawArgs = process.argv.slice(2);
const args = {};
rawArgs.forEach((a, i) => {
  if (a.startsWith('--')) {
    const key = a.replace(/^--/, '');
    const val = rawArgs[i+1] && !rawArgs[i+1].startsWith('--') ? rawArgs[i+1] : true;
    args[key] = val;
  }
});

const tasksFile = path.join(__dirname, 'tasks.json');
const resultsFile = path.join(__dirname, 'task_results.json');
let server = process.env.GENERATOR_SERVER || 'http://localhost:9880';
// prefer IPv4 for localhost to avoid IPv6/localhost resolution races
if (server.startsWith('http://localhost')) server = server.replace('http://localhost', 'http://127.0.0.1');
const once = !!args.once;

// retry/backoff configuration
const MAX_RETRIES = parseInt(process.env.WORKER_MAX_RETRIES || '5', 10);
const BASE_BACKOFF = parseInt(process.env.WORKER_BASE_BACKOFF_MS || '1000', 10);
const JITTER_PCT = Math.max(0, Math.min(1, parseFloat(process.env.WORKER_JITTER_PCT || '0.2')));
const REQ_TIMEOUT_MS = parseInt(process.env.WORKER_REQ_TIMEOUT_MS || '5000', 10);
function sleep(ms){ return new Promise(r=>setTimeout(r, ms)); }

function readTasks(){
  if(!fs.existsSync(tasksFile)) return [];
  try{ return JSON.parse(fs.readFileSync(tasksFile,'utf8')||'[]'); }catch(e){ return []; }
}
function writeTasks(tasks){ fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 2), 'utf8'); }
function appendResult(r){
  const arr = fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile,'utf8')||'[]') : [];
  arr.push(r);
  fs.writeFileSync(resultsFile, JSON.stringify(arr, null, 2), 'utf8');
}

async function processOne(task){
  try{
    console.log('Processing task', task.id, task.template, task.name);
      // quick readiness check: poll /generated a few times to ensure server is accepting connections
      let ready = false;
      for (let i=0;i<6;i++){
        try{ const r = await fetch(`${server}/generated`); if (r && r.ok){ ready = true; break; } }catch(_){ }
        await new Promise(r=>setTimeout(r, 300));
      }
      if (!ready) throw new Error('server-unreachable');

      const res = await fetch(`${server}/generate`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ template: task.template, name: task.name })
    });
    let bodyText = null;
    try{
      // attempt to parse as JSON
      const j = await res.json();
      const result = { taskId: task.id, success: true, response: j, processedAt: Date.now() };
      appendResult(result);
      console.log('Task processed:', result);
      // notify webhook if configured
      if (process.env.GENERATOR_WEBHOOK) {
        try { await fetch(process.env.GENERATOR_WEBHOOK, { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(result) }); } catch(_){}
      }
      return true;
    }catch(parseError){
      // read raw body for logging
      try{ const u = new URL(`${server}/generate`); const lib = u.protocol === 'https:' ? https : http; }catch(e){}
      // store full response text for inspection
      try{ bodyText = await (async ()=>{
        // reuse fetch to get raw string
        const r2 = await fetch(`${server}/generate`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ template: task.template, name: task.name }) });
        try{ return await r2.json(); }catch(e){ return '<<non-json response>>'; }
      })(); }catch(e){ bodyText = '<<failed to read body>>'; }

      const logPath = path.join(__dirname, `failed_response_${task.id}.log`);
      fs.writeFileSync(logPath, typeof bodyText === 'string' ? bodyText : JSON.stringify(bodyText, null, 2), 'utf8');

      // append a deferred record instead of deleting
      const result = { taskId: task.id, success: false, error: 'non-json-response', log: logPath, processedAt: Date.now() };
      appendResult(result);
      console.error('Task deferred (non-json response):', result);
      return false;
  }
  }catch(e){
    const errStr = e && e.stack ? e.stack : String(e);
    const result = { taskId: task.id, success: false, error: String(e), stack: errStr, processedAt: Date.now() };
    appendResult(result);
    console.error('Task failed:', errStr);
    return false;
  }
}

 (async ()=>{
  let running = true;
  while(running){
    const tasks = readTasks();
    const now = Date.now();
    // pick pending tasks which are due (no nextAttempt or nextAttempt <= now)
    const pending = tasks.filter(t => t.status === 'pending' && (!t.nextAttempt || t.nextAttempt <= now));
    if(pending.length === 0){
      console.log('No pending tasks.');
      if(once) return process.exit(0);
      await sleep(5000);
      continue;
    }
    const task = pending[0];
    // mark running
    const updated = tasks.map(t => t.id===task.id ? Object.assign({}, t, {status:'running', startedAt: Date.now()}) : t);
    writeTasks(updated);

    const ok = await processOne(task);

    // decide what to do next based on success or failure
    const currentTasks = readTasks();
    if (ok){
      // remove completed task
      const after = currentTasks.filter(t => t.id !== task.id);
      writeTasks(after);
    } else {
      // increment retry count and reschedule or drop
      const rc = (task.retryCount || 0) + 1;
      if (rc > MAX_RETRIES){
        // drop task (final failure already recorded by processOne)
        const after = currentTasks.filter(t => t.id !== task.id);
        writeTasks(after);
        console.log(`Task ${task.id} exceeded max retries; dropping.`);
      } else {
        const baseDelay = BASE_BACKOFF * Math.pow(2, rc-1);
        const jitterFactor = 1 + (Math.random() * 2 - 1) * JITTER_PCT; // +/- jitter
        const nextAttempt = Date.now() + Math.floor(baseDelay * jitterFactor);
        const newTasks = currentTasks.map(t => t.id===task.id ? Object.assign({}, t, { status: 'pending', retryCount: rc, nextAttempt, retryScheduledAt: Date.now() }) : t);
        writeTasks(newTasks);
        console.log(`Requeued task ${task.id} for retry #${rc} at ${new Date(nextAttempt).toISOString()} (delay=${baseDelay}ms jitter=${(jitterFactor-1).toFixed(2)})`);
      }
    }

    if(once) return process.exit(0);
    // small delay before next
    await sleep(1000);
  }
})();
