#!/usr/bin/env node
const cp = require('child_process');
const path = require('path');
const net = require('net');
const http = require('http');

const TIMEOUT_MS = parseInt(process.argv[2], 10) || parseInt(process.env.TIMEOUT_MS, 10) || 15000;
const SERVER_PORT = parseInt(process.env.GENERATOR_PORT || '9880', 10);
const serverPath = path.join(__dirname, 'generator_server.cjs');

function waitForPort(host, port, timeoutMs){
  const start = Date.now();
  return new Promise((resolve, reject)=>{
    (function check(){
      const s = net.createConnection({host, port}, ()=>{ s.destroy(); resolve(true); });
      s.on('error', ()=>{ s.destroy(); if (Date.now() - start > timeoutMs) return reject(new Error('timeout')); setTimeout(check, 250); });
    })();
  });
}

function postGenerate(name){
  return new Promise((resolve, reject)=>{
    const body = JSON.stringify({ template: 'sample_campaign.js', name });
    const opts = { hostname: '127.0.0.1', port: SERVER_PORT, path: '/generate', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } };
    const req = http.request(opts, res => {
      let b=''; res.on('data', c=>b+=c); res.on('end', ()=> resolve({ status: res.statusCode, body: b, headers: res.headers }));
    });
    req.on('error', reject); req.write(body); req.end();
  });
}

(async ()=>{
  console.log('Starting generator server (background)...');
  const server = cp.spawn(process.execPath, [serverPath], { cwd: path.dirname(serverPath), stdio: ['ignore','pipe','pipe'] });
  server.stdout.on('data', d => process.stdout.write('[gen] '+d.toString()));
  server.stderr.on('data', d => process.stderr.write('[gen-err] '+d.toString()));

  let timedOut = false;
  const killServer = (sig='SIGTERM')=>{ try{ server.kill(sig); }catch(e){} };

  try{
    await Promise.race([
      waitForPort('127.0.0.1', SERVER_PORT, TIMEOUT_MS),
      new Promise((_, rej)=> setTimeout(()=>{ timedOut=true; rej(new Error('wait-for-port-timeout')) }, TIMEOUT_MS))
    ]);
  }catch(e){
    console.error('Server failed to start within timeout', TIMEOUT_MS, 'ms');
    killServer();
    process.exitCode = 2; return;
  }

  console.log('Server appears up; sending POST /generate');
  try{
    const res = await postGenerate('smoke_timeout_test_'+Date.now());
    console.log('POST result status=', res.status);
    console.log('BODY_START');
    console.log(res.body);
    console.log('BODY_END');
  }catch(e){
    console.error('POST failed:', e.message || e);
  }finally{
    killServer();
    // give server a moment to exit
    await new Promise(r=>setTimeout(r,500));
    console.log('Done.');
  }

})();
