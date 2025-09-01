#!/usr/bin/env node
const { spawn, spawnSync } = require('child_process');
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname);
const services = {
  generator: { name: 'generator', cmd: 'node', args: ['tools/generator_server.cjs'], health: 'http://127.0.0.1:9880/' , logPrefix: 'generator' },
  webhook: { name: 'webhook', cmd: 'node', args: ['tools/generator_webhook_receiver.cjs'], health: 'http://127.0.0.1:9980/health', logPrefix: 'webhook' },
  ml: { name: 'ml', cmd: 'node', args: ['tools/ml_server.cjs'], health: 'http://127.0.0.1:9876/health', logPrefix: 'ml' }
};

function usage(){
  console.log('nanobot - workspace helper for dev e2e');
  console.log('Usage: node tools/nanobot.cjs [--dry-run] <command>');
  console.log('Commands:');
  console.log('  start-all       Start generator, webhook, ml (detached, logs in tools/)');
  console.log('  wait-ready      Poll health endpoints until ready or timeout');
  console.log('  build           Run `npm run build`');
  console.log('  playwr-unlock   Run Playwright tests with E2E_EXPECT_SERVICES_UP=1');
  console.log('  help            Show this message');
  console.log('\nFlags: --dry-run (print actions, do not execute)');
}

function spawnDetached(command, args, outLog, errLog){
  const out = fs.openSync(outLog, 'a');
  const err = fs.openSync(errLog, 'a');
  const child = spawn(command, args, { detached: true, stdio: ['ignore', out, err], windowsHide: true });
  child.unref();
  return child.pid;
}

function isUrl(u){ return /^https?:\/\//.test(u); }

function pollUrl(url, timeoutMs = 15000, interval = 500){
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      const lib = url.startsWith('https') ? https : http;
      const req = lib.get(url, res => {
        const ok = res.statusCode && (res.statusCode === 200 || res.statusCode === 204 || res.statusCode === 404);
        req.destroy();
        if (ok) return resolve(true);
        if (Date.now() - start > timeoutMs) return reject(new Error('timeout'));
        setTimeout(check, interval);
      });
      req.on('error', ()=>{
        if (Date.now() - start > timeoutMs) return reject(new Error('timeout'));
        setTimeout(check, interval);
      });
      req.setTimeout(2000, ()=>{ req.destroy(); });
    };
    check();
  });
}

async function startAll(dryRun){
  for (const key of Object.keys(services)){
    const s = services[key];
    const outLog = path.join(LOG_DIR, `${s.logPrefix}_stdout.log`);
    const errLog = path.join(LOG_DIR, `${s.logPrefix}_stderr.log`);
    if (dryRun){
      console.log(`[dry] spawn ${s.cmd} ${s.args.join(' ')} -> ${outLog} ${errLog}`);
    } else {
      console.log(`starting ${s.name}, logging to ${outLog}`);
      try{
        spawnDetached(s.cmd, s.args, outLog, errLog);
      }catch(e){ console.error('start failed', e); }
    }
  }
}

async function waitReady(dryRun, timeoutMs = 15000){
  for (const key of Object.keys(services)){
    const s = services[key];
    if (dryRun){
      console.log(`[dry] poll ${s.health}`);
      continue;
    }
    if (!isUrl(s.health)) { console.log(`no health URL for ${s.name}, skipping`); continue; }
    process.stdout.write(`waiting for ${s.name} at ${s.health} ... `);
    try{
      await pollUrl(s.health, timeoutMs);
      console.log('OK');
    }catch(e){
      console.log('FAILED');
      throw new Error(`${s.name} not ready`);
    }
  }
}

function runBuild(dryRun){
  if (dryRun) return console.log('[dry] npm run build');
  console.log('running build...');
  const r = spawnSync('npm', ['run','build'], { stdio: 'inherit', shell: true });
  if (r.status !== 0) throw new Error('build failed');
}

function runPlaywright(dryRun){
  if (dryRun) return console.log('[dry] npx playwright test --config=playwright.config.ts');
  console.log('running Playwright tests...');
  const env = Object.assign({}, process.env, { E2E_EXPECT_SERVICES_UP: '1' });
  const child = spawn('npx', ['playwright', 'test', '--config=playwright.config.ts'], { stdio: 'inherit', env, shell: true });
  child.on('exit', code => process.exit(code));
}

async function main(){
  const argv = process.argv.slice(2);
  const dryRun = argv.includes('--dry-run') || argv.includes('-n');
  const cmd = argv.find(a => !a.startsWith('-')) || 'help';
  try{
    if (cmd === 'help') return usage();
    if (cmd === 'start-all') return await startAll(dryRun);
    if (cmd === 'wait-ready') return await waitReady(dryRun);
    if (cmd === 'build') return runBuild(dryRun);
      if (cmd === 'playwr-unlock' || cmd === 'playwright') return runPlaywright(dryRun);
      if (cmd === 'bot-spawn'){
        const engine = require('./nanobot_engine.cjs');
        const nameArg = argv.find(a => a.startsWith('--name='));
        const spawnChildrenArg = argv.find(a => a.startsWith('--children='));
        const name = nameArg ? nameArg.split('=')[1] : 'nanobot';
        const spawnChildren = spawnChildrenArg ? Number(spawnChildrenArg.split('=')[1]) : 0;
        if (dryRun) return console.log(`[dry] spawn bot name=${name} children=${spawnChildren}`);
        const r = engine.spawnBot({ name, spawnChildren });
        console.log('spawned', r);
        return;
      }
      if (cmd === 'bot-list'){
        const engine = require('./nanobot_engine.cjs');
        const list = engine.listBots();
        console.log('bots:', list);
        return;
      }
    console.log('unknown command', cmd); usage();
  }catch(e){ console.error('nanobot error:', e && e.message ? e.message : String(e)); process.exit(2); }
}

if (require.main === module) main();
