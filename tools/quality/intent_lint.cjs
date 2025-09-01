#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

(function(){
  const src = path.join(__dirname,'..','..','src');
  const outDir = path.join(__dirname,'..','quality_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `intent_violations_${ts}.json`);
  const violations = [];

  function walk(dir){
    const ents = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of ents){
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile() && full.match(/\.(tsx|ts|jsx|js)$/)){
        try{
          const txt = fs.readFileSync(full,'utf8');
          // check for HYDN_TAG intent requiring skeletons: look for comment 'HYDN_TAG: offline_tolerant'
          if (/HYDN_TAG[:=]\s*offline_tolerant/.test(txt)){
            // ensure skeleton or fallback exists: look for 'fallback' or 'skeleton' or 'loading'
            if (!/skeleton|fallback|loading/i.test(txt)){
              violations.push({ file: full.replace(process.cwd(),'').replace(/^[\\/]/,''), issue: 'offline_tolerant missing skeleton/fallback' });
            }
          }
        }catch(e){ }
      }
    }
  }

  try{ walk(src); }catch(e){ }
  fs.writeFileSync(outPath, JSON.stringify({ generated: ts, violations }, null, 2), 'utf8');
  console.log('[intent_lint] wrote', outPath);
  process.exit(0);
})();
