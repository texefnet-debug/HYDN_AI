const { chromium } = require('playwright');

async function run() {
  const url = process.env.URL || 'http://localhost:8080/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  const capture = { url, console: [], requests: [], logs: '' };

  page.on('console', m => capture.console.push({ type: m.type(), text: m.text() }));
  page.on('requestfailed', r => capture.requests.push({ url: r.url(), method: r.method(), failure: r.failure() }));
  page.on('response', r => { if (r.status() >= 400) capture.requests.push({ url: r.url(), status: r.status(), statusText: r.statusText() }); });
  page.on('pageerror', e => capture.console.push({ type: 'pageerror', text: e.message }));

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
    // wait for toolbar
    await page.waitForSelector('#debug-toolbar', { timeout: 5000 });
  } catch (e) {
    console.error(JSON.stringify({ error: 'navigation_failed', detail: e.message }));
    await browser.close();
    process.exit(1);
  }

  const ids = ['btn-train','btn-optimize','btn-referral','btn-payout','btn-design','btn-simulate','btn-gen-code','btn-review-code'];
  const results = {};
  for (const id of ids) {
    try {
      await page.click('#' + id, { timeout: 3000 });
      // small wait for action to propagate
      await page.waitForTimeout(300);
      // read logs area
      const text = await page.locator('#logs').innerText().catch(()=>'');
      results[id] = { ok: true, logs: text };
    } catch (e) {
      results[id] = { ok: false, error: e.message };
    }
  }

  // read final logs
  capture.logs = await page.locator('#logs').innerText().catch(()=>'');
  capture.results = results;

  console.log(JSON.stringify(capture, null, 2));
  await browser.close();
}

run();
