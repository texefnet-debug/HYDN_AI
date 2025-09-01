const { chromium } = require('playwright');
(async function(){
  try{
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const logs = [];
    page.on('console', msg => logs.push({ type: msg.type(), text: msg.text() }));
    page.on('pageerror', err => logs.push({ type: 'pageerror', text: err.message }));
    const failed = [];
    page.on('requestfailed', req => failed.push({ url: req.url(), error: req.failure() && req.failure().errorText }));

  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });

    // wait up to 10s for tabs or nav items to appear
    try{
      await page.waitForSelector('[role="tab"], .tab, nav li', { timeout: 10000 });
    }catch(e){ /* ignore timeout */ }

    const tabsRole = await page.$$eval('[role="tab"]', els => els.length).catch(()=>-1);
    const tabsClass = await page.$$eval('.tab', els => els.length).catch(()=>-1);
    const navLi = await page.$$eval('nav li', els => els.length).catch(()=>-1);

    const html = await page.content();

    const out = { logs, failedRequests: failed, counts: { tabs_role_tab: tabsRole, tabs_class_tab: tabsClass, nav_li: navLi }, htmlSnippet: html.slice(0,1200) };
    console.log(JSON.stringify(out, null, 2));

    await browser.close();
  }catch(e){
    console.error('SCRIPT_ERROR', e && e.message);
    process.exit(2);
  }
})();
