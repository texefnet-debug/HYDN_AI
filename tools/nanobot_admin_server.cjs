#!/usr/bin/env node
const http = require('http');
const fs = require('fs');
const path = require('path');
const engine = require(path.join(__dirname,'nanobot_engine.cjs'));
const PORT = process.env.NANOBOT_ADMIN_PORT || 9988;
const ADMIN_TOKEN = process.env.NANOBOT_ADMIN_TOKEN || null;

function json(res, obj){ res.setHeader('Content-Type','application/json'); res.end(JSON.stringify(obj,null,2)); }

const server = http.createServer(async (req,res)=>{
  const url = new URL(req.url, `http://localhost:${PORT}`);
  // simple token check for all POST endpoints
  if ((req.method === 'POST' || req.method === 'GET') && ADMIN_TOKEN){
    const auth = req.headers['authorization'] || '';
    if (!auth || !auth.startsWith('Bearer ') || auth.slice(7)!==ADMIN_TOKEN){ res.statusCode=401; return json(res,{ ok:false, err:'unauthorized' }); }
  }

  if (url.pathname === '/' && req.method === 'GET'){
    // tiny UI
    res.setHeader('Content-Type','text/html');
    return res.end(`<!doctype html><html><body><h3>Nanobot Admin</h3>
<form id="spawn"><input name="name" placeholder="name"/><button>Spawn</button></form>
<pre id="out"></pre>
<script>
const out=document.getElementById('out'); const form=document.getElementById('spawn'); form.onsubmit=e=>{e.preventDefault();fetch('/spawn',{method:'POST',headers:{'Content-Type':'application/json','Authorization': 'Bearer '+localStorage.getItem('token')},body:JSON.stringify({name:form.name.value,spawnChildren:0})}).then(r=>r.json()).then(j=>out.innerText=JSON.stringify(j,null,2));}
function refresh(){ fetch('/list',{headers:{'Authorization':'Bearer '+localStorage.getItem('token')}}).then(r=>r.json()).then(j=>out.innerText=JSON.stringify(j,null,2)); }
setInterval(refresh,2000); refresh();
</script></body></html>`);
  }

  if (url.pathname === '/spawn' && req.method === 'POST'){
    let body=''; req.on('data',c=>body+=c); req.on('end', ()=>{
      try{ const cfg = JSON.parse(body||'{}'); const out = engine.spawnBot(cfg); json(res, { ok:true, out }); }catch(e){ json(res, { ok:false, err:e.message }); }
    });
    return;
  }
  if (url.pathname === '/list' && req.method === 'GET'){
    json(res, { ok:true, bots: engine.listBots() }); return;
  }
  if (url.pathname === '/stop' && req.method === 'POST'){
    let body=''; req.on('data',c=>body+=c); req.on('end', ()=>{
      try{ const { id } = JSON.parse(body||'{}'); const ok = engine.stopBotById(id); json(res, { ok }); }catch(e){ json(res, { ok:false, err:e.message }); }
    });
    return;
  }
  if (url.pathname === '/registry' && req.method === 'GET'){
    json(res, { ok:true, registry: engine.readRegistry(), archive: engine.readArchive() }); return;
  }
  if (url.pathname === '/golden' && req.method === 'GET'){
    const p = path.join(__dirname,'golden_logs.json');
    try{ const g = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p,'utf8')||'[]') : []; json(res, { ok:true, golden: g }); }catch(e){ json(res, { ok:false, err:e.message }); }
    return;
  }
  res.statusCode = 404; json(res, { ok:false, message: 'not found' });
});

server.listen(PORT, ()=> console.log(JSON.stringify({ service: 'nanobot-admin', port: PORT, pid: process.pid, startedAt: Date.now() }))); 

