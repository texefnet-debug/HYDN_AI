#!/usr/bin/env node
// tools/health_all.cjs
// Orchestrates quick health checks across ports, services, and UI assets.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const OUT_DIR = path.resolve(__dirname, 'health_artifacts');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

function now() { return Date.now(); }

async function probeHttp(url, timeout = 5000) {
  return new Promise((resolve) => {
    const http = require(url.startsWith('https') ? 'https' : 'http');
    const t = setTimeout(() => resolve({ url, ok: false, error: 'timeout' }), timeout);
    http.get(url, (res) => {
      clearTimeout(t);
      resolve({ url, ok: res.statusCode >= 200 && res.statusCode < 400, status: res.statusCode });
    }).on('error', (e) => { clearTimeout(t); resolve({ url, ok: false, error: e.message }); });
  });
}

async function run() {
  const report = { generated: now(), checks: [] };
  const targets = [
    'http://localhost:8080/_static_dist_health',
    'http://127.0.0.1:9876/',
    'http://127.0.0.1:9880/'
  ];
  for (const t of targets) {
    // eslint-disable-next-line no-await-in-loop
    const r = await probeHttp(t, 3000);
    report.checks.push(r);
  }

  // asset check
  try {
    const cmpScript = path.resolve(__dirname, 'compare_vendor_served.cjs');
    if (fs.existsSync(cmpScript)) {
      const out = execSync(`node "${cmpScript}"`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      report.assetCompare = out.trim().split('\n').slice(-10);
    }
  } catch (e) {
    report.assetCompareError = String(e.message || e);
  }

  const outPath = path.join(OUT_DIR, `health_report_${Date.now()}.json`);
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log('[health_all] wrote', outPath);
}

run().catch((e) => { console.error(e); process.exit(1); });
