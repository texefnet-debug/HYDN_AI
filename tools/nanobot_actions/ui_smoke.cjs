#!/usr/bin/env node
// tools/nanobot_actions/ui_smoke.cjs
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const OUT = path.resolve(__dirname, '..', 'observe_artifacts');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const target = process.env.TARGET || 'http://localhost:8080';
  const trace = { target, ts: Date.now(), runs: [], console: [] };
  page.on('console', m => trace.console.push({ type: m.type(), text: m.text() }));
  try {
    await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 10000 });
    await page.screenshot({ path: path.join(OUT, `ui_screenshot_${Date.now()}.png`) });
    trace.runs.push({ url: target, status: 'ok' });
  } catch (e) {
    trace.runs.push({ url: target, status: 'error', error: String(e.message) });
  } finally {
    await browser.close();
    const outFile = path.join(OUT, `ui_smoke_${Date.now()}.json`);
    fs.writeFileSync(outFile, JSON.stringify(trace, null, 2));
    console.log('[ui_smoke] wrote', outFile);
  }
}

run().catch(e=>{ console.error(e); process.exit(1); });
