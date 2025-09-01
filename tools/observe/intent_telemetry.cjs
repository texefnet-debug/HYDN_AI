#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

(function(){
  const srcDir = path.join(__dirname, '..', 'src');
  const outDir = path.join(__dirname, '..', 'observe_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `intent_map_${ts}.json`);
  const map = {};

  function walk(dir){
    const ents = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of ents){
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile() && (full.endsWith('.tsx') || full.endsWith('.ts') || full.endsWith('.js') || full.endsWith('.jsx'))){
        try{
          const txt = fs.readFileSync(full,'utf8');
          const tags = [];
          const re = /(HYDN_TAGS|HYDN_TAG)[:=]\s*\[?([^\]\n]*)\]?/g;
          let m;
          while ((m = re.exec(txt))){
            tags.push(m[2].trim());
          }
          if (tags.length) map[full.replace(process.cwd(), '')] = tags;
        }catch(e){}
      }
    }
  }

  try{ walk(srcDir); }catch(e){ }
  fs.writeFileSync(outPath, JSON.stringify({ generated: ts, map }, null, 2), 'utf8');
  console.log('[intent_telemetry] wrote', outPath);
  process.exit(0);
})();
