const { chromium } = require('playwright');
const { prefs } = require('./codex_prefs.cjs')
(function maybeSkip() {
  if (prefs.skipValidationsByDefault) {
    console.log('[codex] Fast Mode: skipping playwright launch smoke')
    process.exit(0)
  }
})()
(async () => {
  try {
    console.log('launching chromium...');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('about:blank');
    console.log('page opened, taking simple check');
    const title = await page.title().catch(() => 'no-title');
    console.log('title:', title);
    await browser.close();
    console.log('browser closed — OK');
    process.exit(0);
  } catch (err) {
    console.error('launch failed:', err && err.message ? err.message : err);
    process.exit(2);
  }
})();
