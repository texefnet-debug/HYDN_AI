const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const url = process.argv[2] || 'http://127.0.0.1:8080/';
  const out = process.argv[3] || 'dist/preview.har';
  if (!fs.existsSync('dist')) {
    console.error('dist folder not found - build first');
    process.exit(1);
  }
  const browser = await chromium.launch();
  const context = await browser.newContext({ recordHar: { path: out } });
  const page = await context.newPage();
  console.log('navigating to', url);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await page.waitForTimeout(1500);
  } catch (err) {
    console.error('navigation error', err && err.message);
  }
  await context.close();
  await browser.close();
  console.log('HAR written to', out);
})();
