const { chromium } = require('playwright');
(async function(){
  try{
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const logs = [];
    page.on('console', msg => logs.push({ type: msg.type(), text: msg.text() }));
    page.on('pageerror', err => logs.push({ type: 'pageerror', message: err.message, stack: err.stack }));
    page.on('requestfailed', req => logs.push({ type: 'requestfailed', url: req.url(), error: req.failure() && req.failure().errorText }));

  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
    // wait a bit for errors
    await page.waitForTimeout(3000);

    console.log(JSON.stringify({ logs }, null, 2));
    await browser.close();
  }catch(e){
    console.error('SCRIPT_ERROR', e && e.stack);
    process.exit(2);
  }
})();
