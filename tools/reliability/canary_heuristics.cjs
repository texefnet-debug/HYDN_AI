#!/usr/bin/env node
// tools/reliability/canary_heuristics.cjs
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

(function(){
  const outDir = path.join(__dirname, '..', 'reliability_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `vendor_canary_${ts}.json`);
  const distDir = path.join(process.cwd(), 'dist', 'assets');
  const files = [];
  try{
    if (fs.existsSync(distDir)){
      const ents = fs.readdirSync(distDir);
      for (const e of ents){
        if (/vendor_misc.*\.js/.test(e)){
          const p = path.join(distDir, e);
          const buf = fs.readFileSync(p);
          const h = crypto.createHash('sha1').update(buf).digest('hex');
          files.push({ name: e, size: buf.length, sha1: h });
        }
      }
    }
  }catch(e){ }
  const report = { generated: ts, files };
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('[canary_heuristics] wrote', outPath);
  process.exit(0);
})();
