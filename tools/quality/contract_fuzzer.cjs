#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async function(){
  const outDir = path.join(__dirname,'..','quality_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `fuzz_results_${ts}.json`);
  const results = { generated: ts, runs: [] };

  // Basic contract fuzzer: find pages in src/pages and load them in headless to catch runtime errors
  const pagesDir = path.join(process.cwd(),'src','pages');
  let pageFiles = [];
  try{ pageFiles = fs.readdirSync(pagesDir).filter(f=>/\.tsx?$/.test(f)); }catch(e){}

  if (pageFiles.length === 0){
    fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');
    console.log('[contract_fuzzer] nothing to fuzz');
    process.exit(0);
  }

  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  for (const f of pageFiles){
    const route = '/' + f.replace(/\.tsx?$/, '').replace(/index$/,'');
    try{
      const r = await page.goto('http://localhost:8080' + route, { waitUntil: 'domcontentloaded', timeout: 10000 });
      results.runs.push({ page: f, route, status: r && r.status ? r.status() : 'ok' });
    }catch(err){
      results.runs.push({ page: f, route, error: String(err && err.message) });
    }
  }

  await browser.close();
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');
  console.log('[contract_fuzzer] wrote', outPath);
  process.exit(0);
})();
