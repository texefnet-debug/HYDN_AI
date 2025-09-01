#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

(function(){
  const cfgFiles = ['vite.config.ts','tailwind.config.ts','tsconfig.json','tsconfig.app.json'];
  const outDir = path.join(__dirname, '..', 'reliability_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `drift_report_${ts}.json`);
  const items = [];
  for (const f of cfgFiles){
    const p = path.join(process.cwd(), f);
    try{
      const txt = fs.readFileSync(p,'utf8');
      const h = crypto.createHash('sha1').update(txt).digest('hex');
      items.push({ file: f, exists: true, sha1: h, length: txt.length });
    }catch(e){ items.push({ file: f, exists: false }); }
  }
  fs.writeFileSync(outPath, JSON.stringify({ generated: ts, items }, null, 2), 'utf8');
  console.log('[drift_sensors] wrote', outPath);
  process.exit(0);
})();
