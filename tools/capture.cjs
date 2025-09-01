const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  try {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    // capture console messages
    page.on('console', msg => {
      fs.appendFileSync('tools/playwright_console.log', `${msg.type()}: ${msg.text()}\n`);
    });
    page.on('pageerror', err => {
      fs.appendFileSync('tools/playwright_console.log', `pageerror: ${err.message}\n`);
    });

    await page.goto('http://localhost:8080/', { waitUntil: 'networkidle' });
    await page.screenshot({ path: 'tools/playwright_screenshot.png', fullPage: true });

    await browser.close();
    console.log('Saved tools/playwright_screenshot.png and tools/playwright_console.log');
  } catch (e) {
    console.error('Capture failed:', e);
    process.exit(1);
  }
})();
