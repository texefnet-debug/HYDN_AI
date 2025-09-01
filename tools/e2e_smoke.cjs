#!/usr/bin/env node
const cp = require('child_process');
const net = require('net');
const { chromium } = require('playwright');

const PORT = parseInt(process.env.PORT || '4173', 10);
const DEADLINE_MS = parseInt(process.env.E2E_TIMEOUT_MS || '45000', 10);

function waitForPort(host, port, timeoutMs){
  const start = Date.now();
  return new Promise((resolve, reject)=>{
    (function check(){
      const s = net.createConnection({host, port}, ()=>{ s.destroy(); resolve(true); });
      s.on('error', ()=>{ s.destroy(); if (Date.now() - start > timeoutMs) return reject(new Error('timeout')); setTimeout(check, 200); });
    })();
  });
}

(async ()=>{
  // Global watchdog to avoid hangs
  const watchdog = setTimeout(() => {
    console.error('E2E watchdog timeout exceeded; aborting');
    process.exit(3);
  }, DEADLINE_MS);
  watchdog.unref?.();
  console.log('Starting vite preview server...');
  const srv = cp.spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--strictPort', '--port', String(PORT)], { stdio: ['ignore','pipe','pipe'] });
  srv.stdout.on('data', d => process.stdout.write('[srv] '+d.toString()));
  srv.stderr.on('data', d => process.stderr.write('[srv-err] '+d.toString()));

  try{
    await waitForPort('127.0.0.1', PORT, 10000);
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${PORT}/`, { timeout: 10000 });
    // Quick checks
    const lang = await page.evaluate(() => document.documentElement.getAttribute('lang'));
    if (lang !== 'en') throw new Error('lang not set to en');
  // wait for app root to be hydrated
  await page.waitForSelector('#root', { timeout: 5000 });
    // No severe console errors
    const errors = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.waitForTimeout(500);
    if (errors.length > 0) throw new Error('console errors: '+errors.join('\n'));
    await browser.close();
    console.log('E2E smoke passed.');
    process.exitCode = 0;
  }catch(e){
    console.error('E2E smoke failed:', e && e.message ? e.message : String(e));
    process.exitCode = 2;
  }finally{
    try{ srv.kill(); }catch(_){ }
    clearTimeout(watchdog);
  }
})();
