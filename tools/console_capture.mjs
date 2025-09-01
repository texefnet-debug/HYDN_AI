import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const outDir = path.resolve('./tools');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
const logPath = path.join(outDir, 'console_capture.log');
const shotPath = path.join(outDir, 'console_capture.png');
fs.writeFileSync(logPath, `Console capture started: ${new Date().toISOString()}\n\n`);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('console', msg => {
    const text = `[console:${msg.type()}] ${msg.text()}`;
    fs.appendFileSync(logPath, text + '\n');
  });

  page.on('pageerror', err => {
    const text = `[pageerror] ${err.message}\n${err.stack}`;
    fs.appendFileSync(logPath, text + '\n');
  });

  page.on('response', response => {
    if (response.status() >= 400) {
      const text = `[response:${response.status()}] ${response.url()}`;
      fs.appendFileSync(logPath, text + '\n');
    }
  });

  page.on('requestfailed', req => {
    const r = `[requestfailed] ${req.url()} -> ${req.failure()?.errorText || req.failure()?.error}`;
    fs.appendFileSync(logPath, r + '\n');
  });

  try {
    const url = process.argv[2] || 'http://localhost:4173/';
    fs.appendFileSync(logPath, `Navigating to ${url}\n`);
    console.log('Navigating to', url);
    const resp = await page.goto(url, { waitUntil: 'load', timeout: 15000 });
    fs.appendFileSync(logPath, `Navigation finished. status=${resp?.status()}\n`);
    await page.screenshot({ path: shotPath, fullPage: true });
    fs.appendFileSync(logPath, `Screenshot saved to ${shotPath}\n`);
  } catch (e) {
    fs.appendFileSync(logPath, `[fatal] ${e.message}\n${e.stack}\n`);
  } finally {
    await browser.close();
    fs.appendFileSync(logPath, `Finished at ${new Date().toISOString()}\n`);
    console.log('Capture complete:', logPath, shotPath);
  }
})();
