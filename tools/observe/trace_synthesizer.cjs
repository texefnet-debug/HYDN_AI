#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async function(){
  const target = process.argv[2] || process.env.TARGET || 'http://localhost:8080';
  const outDir = path.join(__dirname, '..', 'observe_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `traces_${ts}.json`);

  const routes = ['/', '/training-gym', '/generators', '/referrals'];
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  const results = { target, startedAt: ts, runs: [] };

  page.on('console', msg => {
    results.console = results.console || [];
    results.console.push({ type: msg.type(), text: msg.text() });
  });

  page.on('requestfailed', req => {
    results.requestFailures = results.requestFailures || [];
    results.requestFailures.push({ url: req.url(), error: req.failure() && req.failure().errorText });
  });

  for (const r of routes){
    const url = new URL(r, target).toString();
    const start = Date.now();
    try{
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      // wait for #root or short network idle
      try { await page.waitForSelector('#root', { timeout: 3000 }); } catch(e){}
      const navEnd = Date.now();
      const metrics = await page.evaluate(() => {
        return { now: Date.now(), title: document.title || null, hasRoot: !!document.querySelector('#root') };
      });
      results.runs.push({ route: r, url, status: 'ok', durationMs: navEnd - start, metrics });
    } catch (err){
      const when = Date.now();
      results.runs.push({ route: r, url, status: 'error', durationMs: when - start, error: String(err && err.message) });
    }
  }

  await browser.close();
  results.finishedAt = Date.now();
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');
  console.log('[trace_synthesizer] wrote', outPath);
  process.exit(0);
})();
