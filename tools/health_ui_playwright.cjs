#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT, { recursive: true });

const playwright = require('playwright');

const BUTTON_IDS = ['#btn-train','#btn-optimize','#btn-referral','#btn-payout','#btn-design','#btn-simulate','#btn-gen-code','#btn-review-code'];
const ROUTES = ['/','/training-gym','/generators','/referrals','/this-route-should-404'];
// concurrency: how many pages to visit in parallel (default 2)
const CONCURRENCY = parseInt(process.env.HEALTH_UI_CONCURRENCY || process.env.UI_PROBE_CONCURRENCY || '2', 10) || 2;

async function probeUrl(url, ms = 2000){
  try{
    const res = await fetch(url, { method: 'GET', cache: 'no-store', redirect: 'follow' });
    return res.ok;
  }catch(e){
    return false;
  }
}

async function autoDetect(){
  const candidates = [ 'http://127.0.0.1:4173', 'http://127.0.0.1:8080', 'http://localhost:4173', 'http://localhost:8080' ];
  for (const c of candidates){
    if (await probeUrl(c)) return c.replace(/\/$/,'');
  }
  return null;
}

async function run(){
  const targetBase = process.argv[2] || await autoDetect();
  if (!targetBase){
    console.error('No UI target detected (checked preview/dev).');
    process.exit(3);
  }
  const target = targetBase + '/';

  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext();

  // aggregate logs across parallel pages
  const consoleLogs = [];
  const network = [];
  let hadConsoleError = false;
  let hadPageError = false;

  function attachListeners(page, tag) {
    page.on('console', m => {
      const o = { tag, type: m.type(), text: m.text(), location: m.location() };
      consoleLogs.push(o);
      if (m.type() === 'error') hadConsoleError = true;
    });
    page.on('pageerror', e => { consoleLogs.push({ tag, type: 'pageerror', text: String(e) }); hadPageError = true; });
    page.on('request', req => network.push({ tag, type: 'request', url: req.url(), method: req.method(), headers: req.headers() }));
    page.on('response', async res => {
      try{
        const headers = res.headers();
        const size = headers['content-length'] || null;
        network.push({ tag, type: 'response', url: res.url(), status: res.status(), headers, size });
      }catch(e){ network.push({ tag, type: 'response', url: res.url(), status: res.status() }); }
    });
    page.on('requestfailed', rf => network.push({ tag, type: 'requestfailed', url: rf.url(), error: rf.failure()?.errorText || rf.failure() }));
  }

  const results = { generated: new Date().toISOString(), target: targetBase, routes: {}, elements: {}, console: [], network: [] };

  // Visit root first using a dedicated page (fast check)
  try{
    const rootPage = await context.newPage();
    attachListeners(rootPage, 'root');
    await rootPage.goto(target, { waitUntil: 'domcontentloaded', timeout: 8000 });
    await rootPage.waitForTimeout(300);
    results.elements['#root'] = (await rootPage.$('#root')) !== null;
    results.elements['#debug-toolbar'] = (await rootPage.$('#debug-toolbar')) !== null;
    for (const id of BUTTON_IDS){ results.elements[id] = (await rootPage.$(id)) !== null; }
    // take a quick screenshot from root page
    const shotPath = path.join(OUT,'ui_screenshot.png');
    await rootPage.screenshot({ path: shotPath, fullPage: true });
    await rootPage.close();
  }catch(e){ /* continue, will record errors */ }

  // Parallel route visits with limited concurrency
  const routes = ROUTES.slice();
  const routeResults = {};
  async function worker(workerId){
    while (routes.length) {
      const r = routes.shift();
      if (!r) break;
      const url = targetBase + (r.startsWith('/') ? r : '/' + r);
      const tag = `w${workerId}:${r}`;
      const page = await context.newPage();
      attachListeners(page, tag);
      const routeRes = { route: r, url, status: null, title: null, errors: [] };
      try{
        const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 8000 });
        routeRes.status = resp ? resp.status() : null;
        try{ routeRes.title = await page.title(); }catch(e){}
        await page.waitForTimeout(300);
      }catch(e){ routeRes.errors.push(String(e)); }
      try{ await page.close(); }catch(e){}
      routeResults[r] = routeRes;
    }
  }

  const workers = [];
  for (let i=0;i<Math.max(1, Math.min(CONCURRENCY, ROUTES.length)); i++) workers.push(worker(i+1));
  await Promise.all(workers);

  for (const [k,v] of Object.entries(routeResults)) results.routes[k] = v;

  // screenshot was captured from root page earlier

  // Save compacted console and network artifacts (keep only valuable info)
  // compact console: only errors and pageerrors, deduplicated with counts
  const errorConsole = consoleLogs.filter(c => c.type === 'error' || c.type === 'pageerror')
    .map(c => ({ type: c.type, text: c.text, location: (c.location && c.location.url) ? { url: c.location.url, line: c.location.lineNumber, column: c.location.columnNumber } : null }));
  const consoleCounts = {};
  for (const e of errorConsole){ consoleCounts[e.text] = (consoleCounts[e.text]||0)+1; }
  const topConsole = Object.entries(consoleCounts).sort((a,b)=>b[1]-a[1]).slice(0,50).map(([text,count])=>({ text, count }));
  // respect COMPACT_LEVEL env var: if medium/high, truncate long messages
  const COMPACT_LEVEL = process.env.COMPACT_LEVEL || process.env.HEALTH_COMPACT_LEVEL || 'low';
  function truncate(s,n=200){ if (!s) return s; return (s.length>n) ? s.slice(0,n)+'...': s; }
  if (COMPACT_LEVEL !== 'low'){
    for (const t of topConsole) t.text = truncate(t.text, COMPACT_LEVEL==='high'?500:200);
  }

  // compact network: keep only failed requests/responses (status >=400 or requestfailed)
  const failedNetwork = network.filter(n => n.type === 'requestfailed' || (n.type === 'response' && n.status && n.status >= 400))
    .map(n => ({ type: n.type, url: n.url, status: n.status || null, error: (COMPACT_LEVEL==='low' ? (n.error ? '[truncated]' : null) : n.error), size: n.size || null }));

  // Minimal routes summary
  const compactRoutes = {};
  for (const [k,v] of Object.entries(results.routes)){
    compactRoutes[k] = { route: v.route, url: v.url, status: v.status, title: v.title, errors: (v.errors && v.errors.length) ? v.errors.slice(0,5) : [] };
  }

  const compact = {
    generated: results.generated,
    target: results.target,
    elements: results.elements,
    routes: compactRoutes,
    consoleSummary: { totalConsole: consoleLogs.length, errorCount: errorConsole.length, topErrors: topConsole },
    networkSummary: { totalNetwork: network.length, failedCount: failedNetwork.length, failures: failedNetwork.slice(0,50) }
  };

  fs.writeFileSync(path.join(OUT,'ui_routes.json'), JSON.stringify(compact.routes, null, 2));
  fs.writeFileSync(path.join(OUT,'ui_results.compact.json'), JSON.stringify(compact, null, 2));


  await browser.close();

  // Determine failures: any console error/pageerror or missing critical elements
  const missingCritical = !results.elements['#root'] || !results.elements['#debug-toolbar'];
  const missingButtons = BUTTON_IDS.filter(id=>!results.elements[id]);
  const consoleError = hadConsoleError || hadPageError || consoleLogs.some(c=>c.type==='error' || c.type==='pageerror');

  if (missingCritical || missingButtons.length>0 || consoleError){
    console.error('UI probe found issues', { missingCritical, missingButtons, consoleError });
    // write a small summary
    fs.writeFileSync(path.join(OUT,'ui_summary.json'), JSON.stringify({ missingCritical, missingButtons, consoleError }, null, 2));
    process.exit(2);
  }

  console.log('UI probe OK — artifacts in tools/health_artifacts/');
  process.exit(0);
}

run().catch(e=>{ console.error('health_ui error', String(e)); process.exit(4); });
