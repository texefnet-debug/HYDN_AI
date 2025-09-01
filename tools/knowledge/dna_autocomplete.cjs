#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

(function(){
  const outDir = path.join(__dirname,'..','knowledge_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `dna_patterns_${ts}.json`);

  const srcDir = path.join(process.cwd(),'src');
  const patterns = { imports: {}, names: {}, tailwind: {} };

  function walk(dir){
    try{
      const files = fs.readdirSync(dir, { withFileTypes: true });
      for (const f of files){
        const full = path.join(dir, f.name);
        if (f.isDirectory()) walk(full);
        else if (f.isFile() && full.endsWith('.tsx')){
          const txt = fs.readFileSync(full,'utf8');
          const im = txt.match(/from\s+'([^']+)'/g) || [];
          im.forEach(i=>{ const m = i.match(/'([^']+)'/); if (m) patterns.imports[m[1]] = (patterns.imports[m[1]]||0)+1; });
          const cls = txt.match(/className=\{?"([^"]+)"/g) || [];
          cls.forEach(c=>{ const m=c.match(/"([^"]+)"/); if (m){ m[1].split(/\s+/).forEach(tok=>{ patterns.tailwind[tok] = (patterns.tailwind[tok]||0)+1; }); } });
        }
      }
    }catch(e){}
  }
  walk(srcDir);
  fs.writeFileSync(outPath, JSON.stringify({ generated: ts, patterns }, null, 2), 'utf8');
  console.log('[dna_autocomplete] wrote', outPath);
  process.exit(0);
})();
