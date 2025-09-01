const { chromium } = require('playwright');
const fs = require('fs');
(async()=>{
  try{
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const consoleMsgs = [];
    page.on('console', msg => consoleMsgs.push({ type: msg.type(), text: msg.text() }));
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    const reqFails = [];
    page.on('requestfailed', req => reqFails.push({ url: req.url(), err: req.failure() && req.failure().errorText }));
    const badResponses = [];
    page.on('response', res => { if (res.status() >= 400) badResponses.push({ url: res.url(), status: res.status() }); });

  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 30000 });
    // wait more for async mounts
    await page.waitForTimeout(8000);

    const counts = {};
    counts.role_tab = await page.$$eval('[role="tab"]', els => els.length).catch(()=>-1);
    counts.tab_class = await page.$$eval('.tab', els => els.length).catch(()=>-1);
    counts.nav_li = await page.$$eval('nav li', els => els.length).catch(()=>-1);
    counts.app_root_exists = await page.$eval('#root', el => !!el).catch(()=>false);

    const html = await page.content();
    // save a screenshot for visual inspection
    const screenshotPath = 'N:\\Downloads\\HYDN_AI\\tools\\headless_screenshot.png';
    await page.screenshot({ path: screenshotPath, fullPage: false });

    const out = {
      console: consoleMsgs.slice(-500),
      pageErrors,
      requestFailures: reqFails,
      badResponses,
      counts,
      htmlSnippet: html.slice(0,1600),
      screenshotPath
    };

    console.log(JSON.stringify(out, null, 0));
    await browser.close();
  }catch(e){
    console.error('SCRIPT_ERROR', e && e.message);
    process.exit(2);
  }
})();
