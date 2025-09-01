const { chromium } = require('playwright');
const http = require('http');
// require server.js by spawning a child process to isolate it
const { spawn } = require('child_process');

(async () => {
  const port = 8080;
  const url = `http://127.0.0.1:${port}/`;
  const serverProc = spawn(process.execPath, ['server.cjs'], { cwd: __dirname, stdio: 'ignore', detached: true });
  serverProc.unref();
  console.log('server started, pid', serverProc.pid);
  // wait for server to start
  await new Promise(res => setTimeout(res, 1000));

  const browser = await chromium.launch();
  const context = await browser.newContext({ recordHar: { path: 'dist/preview_prod_br.har' } });
  const page = await context.newPage();
  console.log('navigating to', url);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await page.waitForTimeout(1000);
  } catch (err) {
    console.error('navigation error', err && err.message);
  }
  await context.close();
  await browser.close();
  console.log('HAR written to dist/preview_prod_br.har');

  try { process.kill(serverProc.pid); } catch(e) {}
  process.exit(0);
})();
