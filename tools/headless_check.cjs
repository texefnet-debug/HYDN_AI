const { chromium } = require('playwright');
(async function(){
  try{
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    page.on('console', msg => console.log('CONSOLE['+msg.type()+']', msg.text()));
    await page.addInitScript(() => {
      window.addEventListener('error', function(e) {
        try { console.error('WIN_ERROR', e.message, e.filename, e.lineno, e.colno, e.error && e.error.stack); } catch(_){}
      });
      window.addEventListener('unhandledrejection', function(e) {
        try { console.error('UNHANDLED_REJECTION', e.reason && e.reason.message, e.reason && e.reason.stack || e.reason); } catch(_){}
      });
    });
    page.on('pageerror', err => {
      console.log('PAGE_ERROR', err.message);
      if (err.stack) console.log('PAGE_ERROR_STACK', err.stack);
    });
    page.on('requestfailed', req => console.log('REQ_FAIL', req.url(), req.failure() && req.failure().errorText));
    page.on('response', async resp => {
      try {
        const url = resp.url();
        const ct = resp.headers()['content-type'] || '';
        const ce = resp.headers()['content-encoding'] || '';
        const status = resp.status();
        if (url.endsWith('.js') || ct.includes('javascript') || resp.request().resourceType() === 'script') {
          const body = await resp.text().catch(()=>'<body-unavailable>');
          console.log('RESP', url, status, ct, ce, body.slice(0,200).replace(/\n/g,' '));
        }
      } catch (e) {
        console.log('RESP_ERROR', e && e.message);
      }
    });
  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const tabsRole = await page.$$eval('[role="tab"]', els => els.length).catch(()=>-1);
    const tabsClass = await page.$$eval('.tab', els => els.length).catch(()=>-1);
    const navLi = await page.$$eval('nav li', els => els.length).catch(()=>-1);
    console.log(JSON.stringify({ tabs_role_tab: tabsRole, tabs_class_tab: tabsClass, nav_li: navLi }));
    console.log('PAGE_HTML_SNIPPET_START');
    const html = await page.content();
    console.log(html.slice(0,800));
    await browser.close();
  }catch(e){
    console.error('SCRIPT_ERROR', e && e.message);
    process.exit(2);
  }
})();
