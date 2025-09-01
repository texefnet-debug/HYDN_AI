#!/usr/bin/env node
const cp = require('child_process');
const path = require('path');
const fs = require('fs');
const net = require('net');

const SERVER_PORT = parseInt(process.env.GENERATOR_PORT || '9880', 10);
const WEBHOOK_PORT = parseInt(process.env.WEBHOOK_PORT || '9980', 10);
const DEADLINE_MS = parseInt(process.env.INTEG_TIMEOUT_MS || '40000', 10);
const serverPath = path.join(__dirname, 'generator_server.cjs');
const workerPath = path.join(__dirname, 'auto_worker.cjs');
const webhookPath = path.join(__dirname, 'generator_webhook_receiver.cjs');
const tasksPath = path.join(__dirname, 'tasks.json');
const resultsPath = path.join(__dirname, 'task_results.json');
const generatedDir = path.join(__dirname, 'generated');

function waitForPort(host, port, timeoutMs){
  const start = Date.now();
  return new Promise((resolve, reject)=>{
    (function check(){
      const s = net.createConnection({host, port}, ()=>{ s.destroy(); resolve(true); });
      s.on('error', ()=>{ s.destroy(); if (Date.now() - start > timeoutMs) return reject(new Error('timeout')); setTimeout(check, 250); });
    })();
  });
}

(async ()=>{
  const watchdog = setTimeout(() => {
    console.error('Integration watchdog timeout exceeded; aborting');
    process.exit(3);
  }, DEADLINE_MS);
  watchdog.unref?.();
  // clean previous results
  try{ fs.unlinkSync(resultsPath); }catch(_){ }
  try{ fs.unlinkSync(tasksPath); }catch(_){ }

  console.log('Starting generator server and webhook receiver...');
  const server = cp.spawn(process.execPath, [serverPath], { cwd: path.dirname(serverPath), stdio: ['ignore','pipe','pipe'] });
  const webhook = cp.spawn(process.execPath, [webhookPath], { cwd: path.dirname(webhookPath), stdio: ['ignore','pipe','pipe'] });
  server.stdout.on('data', d => process.stdout.write('[gen] '+d.toString()));
  server.stderr.on('data', d => process.stderr.write('[gen-err] '+d.toString()));
  webhook.stdout.on('data', d => process.stdout.write('[webhook] '+d.toString()));
  webhook.stderr.on('data', d => process.stderr.write('[webhook-err] '+d.toString()));

  const killAll = ()=>{ try{ server.kill(); }catch(_){ } try{ webhook.kill(); }catch(_){ } };

  try{
    await waitForPort('127.0.0.1', SERVER_PORT, 10000);
    await waitForPort('127.0.0.1', WEBHOOK_PORT, 10000);

    // enqueue one task
    const taskId = Date.now();
    const task = { id: taskId, template: 'sample_campaign.js', name: 'integration_smoke', status: 'pending', enqueuedAt: Date.now() };
    fs.writeFileSync(tasksPath, JSON.stringify([task], null, 2), 'utf8');

    console.log('Running worker once...');
    await new Promise((resolve, reject)=>{
      const env = Object.assign({}, process.env, { GENERATOR_SERVER: `http://127.0.0.1:${SERVER_PORT}`, GENERATOR_WEBHOOK: `http://127.0.0.1:${WEBHOOK_PORT}` });
      const p = cp.spawn(process.execPath, [workerPath, '--once'], { cwd: path.dirname(workerPath), env, stdio: ['ignore','pipe','pipe'] });
      p.stdout.on('data', d => process.stdout.write('[worker] '+d.toString()));
      p.stderr.on('data', d => process.stderr.write('[worker-err] '+d.toString()));
      p.on('exit', code => code === 0 ? resolve() : reject(new Error('worker-exit-'+code)) );
    });

    // assert outputs
    const results = fs.existsSync(resultsPath) ? JSON.parse(fs.readFileSync(resultsPath,'utf8')||'[]') : [];
    const ok = results.some(r => r.taskId === taskId && r.success === true);
    if (!ok) throw new Error('no-success-result');

    const files = fs.readdirSync(generatedDir).filter(Boolean);
    if (!files || files.length === 0) throw new Error('no-generated-artifacts');

    console.log('Integration smoke passed. Task and artifact present.');
    process.exitCode = 0;
  }catch(e){
    console.error('Integration smoke failed:', e && e.message ? e.message : String(e));
    process.exitCode = 2;
  }finally{
    killAll();
    clearTimeout(watchdog);
  }
})();
