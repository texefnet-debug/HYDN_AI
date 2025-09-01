#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

(function(){
  const outDir = path.join(__dirname, '..', 'runtime_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `rollback_${ts}.json`);
  const distDir = path.join(process.cwd(), 'dist');
  const lastGoodMarker = path.join(distDir, 'last_good.marker');
  const report = { generated: ts };
  if (fs.existsSync(lastGoodMarker)){
    const lastGood = fs.readFileSync(lastGoodMarker,'utf8').trim();
    report.action = 'would_rollback';
    report.from = fs.existsSync(distDir)? 'current' : 'missing';
    report.to = lastGood;
    report.note = 'Simulated rollback record written. To perform rollback, replace dist/ with the saved artifact and restart server.';
  } else {
    report.action = 'noop';
    report.note = 'No last_good.marker found in dist/. Nothing to rollback.';
  }
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('[auto_rollback] wrote', outPath);
  process.exit(0);
})();
