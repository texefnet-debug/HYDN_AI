const { chromium } = require('playwright');

async function capture(url) {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  const logs = { url, console: [], errors: [], requests: [] };

  page.on('console', msg => {
    try { logs.console.push({ type: msg.type(), text: msg.text(), location: msg.location() }); } catch(e) { logs.console.push({ type: 'unknown', text: String(msg) }); }
  });
  page.on('pageerror', err => logs.errors.push({ message: err.message, stack: err.stack }));
  page.on('requestfailed', req => logs.requests.push({ url: req.url(), method: req.method(), failure: req.failure() }));
  page.on('response', res => {
    if (res.status() >= 400) logs.requests.push({ url: res.url(), status: res.status(), statusText: res.statusText() });
  });

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 }).catch(()=>{});
    // wait a bit for lazy imports and runtime activity
    await page.waitForTimeout(2000);
  } catch (e) {
    logs.errors.push({ message: 'navigation-failed', detail: e.message });
  }

  await browser.close();
  return logs;
}

(async ()=>{
  const urls = ['http://localhost:8080/', 'http://192.168.12.173:8080/'];
  const results = [];
  for (const u of urls) {
    try { results.push(await capture(u)); } catch (e) { results.push({ url: u, error: e.message }); }
  }
  console.log(JSON.stringify(results, null, 2));
})();
