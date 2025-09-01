#!/usr/bin/env node
const http = require('http');
const port = process.env.WEBHOOK_PORT || 9980;
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const tasksPath = path.join(dir, 'tasks.json');
const resultsPath = path.join(dir, 'task_results.json');

const server = http.createServer((req,res)=>{
  // CORS for local UI panels - allow preview origins explicitly
  const origin = req.headers.origin || req.headers.host || '';
  const allowed = ['http://localhost:8080', 'http://127.0.0.1:8080', 'http://localhost:4173', 'http://127.0.0.1:4173'];
  /* NANOBOT_CORS_ADDED */
  if (allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  if (req.method === 'POST'){
    let b=''; req.on('data',c=>b+=c); req.on('end', ()=>{
      try{ const j = JSON.parse(b); 
        // dev-only requeue endpoint
        if (req.url && req.url === '/requeue' && j && j.taskId){
          const fs = require('fs'); const path = require('path');
          const dir = __dirname;
          const resultsPath = path.join(dir, 'task_results.json');
          const tasksPath = path.join(dir, 'tasks.json');
          const results = fs.existsSync(resultsPath) ? JSON.parse(fs.readFileSync(resultsPath,'utf8')||'[]') : [];
          const entry = results.find(r => r.taskId === j.taskId);
          if (!entry){ res.writeHead(404,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ ok:false, error:'not found' })); }
          // attempt to reconstruct original task from response or log
          const orig = (entry && entry.response && entry.response.request) ? entry.response.request : null;
          if (!orig){
            // try to find a corresponding task file or fail
            res.writeHead(400,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ ok:false, error:'no original task payload available' }));
          }
          const tasks = fs.existsSync(tasksPath) ? JSON.parse(fs.readFileSync(tasksPath,'utf8')||'[]') : [];
          const now = Date.now();
          const newTask = Object.assign({}, orig, { id: now, status: 'pending', enqueuedAt: now, retryCount: 0 });
          tasks.push(newTask);
          fs.writeFileSync(tasksPath, JSON.stringify(tasks, null, 2), 'utf8');
          res.writeHead(200,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ ok:true, requeued: newTask.id }));
        }
        console.log('WEBHOOK RECEIVED:', j);
      }catch(e){ console.error('hook parse error', e); }
      res.writeHead(200,{'Content-Type':'application/json'}); res.end(JSON.stringify({ok:true}));
    });
    return;
  }
  // expose simple results endpoint for in-app visibility
  if (req.method === 'GET' && req.url && req.url.startsWith('/results')){
    try{
      const results = fs.existsSync(resultsPath) ? JSON.parse(fs.readFileSync(resultsPath,'utf8')||'[]') : [];
      const failedLogs = fs.readdirSync(dir).filter(f => /^failed_response_.*\.log$/.test(f));
      res.writeHead(200,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({ ok: true, results, failedLogs }));
    }catch(e){
      res.writeHead(500,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({ ok:false, error: String(e) }));
    }
  }

  // serve a failed log content
  if (req.method === 'GET' && req.url && req.url.startsWith('/log')){
    const u = new URL(req.url, 'http://localhost');
    const file = u.searchParams.get('file') || '';
    if (!/^failed_response_.*\.log$/.test(file)) { res.writeHead(400); return res.end('bad file'); }
    const p = path.join(dir, file);
    if (!fs.existsSync(p)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200,{'Content-Type':'text/plain'});
    return res.end(fs.readFileSync(p,'utf8'));
  }

  // requeue endpoint: expects { template, name } and optional { taskId }
  if (req.method === 'POST' && req.url === '/requeue'){
    let b=''; req.on('data',c=>b+=c); req.on('end', ()=>{
      try{
        const body = b ? JSON.parse(b) : {};
        const template = body.template || 'sample_campaign.js';
        const name = body.name || ('requeue-'+(body.taskId||Date.now()));
        const owner = body.owner || process.env.USER || process.env.USERNAME || 'local';
        const now = Date.now();
        const task = { id: now, template, name, status: 'pending', owner, enqueuedAt: now, createdAt: now, retryCount: 0, nextAttempt: now };
        const arr = fs.existsSync(tasksPath) ? JSON.parse(fs.readFileSync(tasksPath,'utf8')||'[]') : [];
        arr.push(task); fs.writeFileSync(tasksPath, JSON.stringify(arr, null, 2), 'utf8');
        res.writeHead(200,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ ok:true, task }));
      }catch(e){ res.writeHead(400,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ ok:false, error: String(e) })); }
    });
    return;
  }

  // summary metrics
  if (req.method === 'GET' && req.url === '/metrics'){
    try{
      const results = fs.existsSync(resultsPath) ? JSON.parse(fs.readFileSync(resultsPath,'utf8')||'[]') : [];
      const total = results.length;
      const ok = results.filter(r => r && r.success === true).length;
      const fail = total - ok;
      res.writeHead(200,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({ ok:true, total, success: ok, failed: fail, time: Date.now() }));
    }catch(e){ res.writeHead(500,{'Content-Type':'application/json'}); return res.end(JSON.stringify({ ok:false, error:String(e) })); }
  }
  // simple health endpoint for readiness probes
  if (req.method === 'GET' && req.url === '/health'){
    try{
      const results = fs.existsSync(resultsPath) ? JSON.parse(fs.readFileSync(resultsPath,'utf8')||'[]') : [];
      const total = results.length;
      const ok = results.filter(r => r && r.success === true).length;
      res.writeHead(200,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({ ok:true, status:'healthy', totalResults: total, success: ok, time: Date.now() }));
    }catch(e){
      res.writeHead(500,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({ ok:false, error: String(e) }));
    }
  }
  res.writeHead(200,{'Content-Type':'text/plain'}); res.end('webhook receiver');
});
server.listen(port, ()=>{
  // Emit a single structured JSON line for automated watchers to parse
  try{
    const info = { service: 'generator_webhook_receiver', port: Number(port), pid: process.pid, startedAt: Date.now() };
    console.log(JSON.stringify(info));
  }catch(e){
    console.log('webhook receiver listening on', port);
  }
});
