#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

(function(){
  const outDir = path.join(__dirname,'..','knowledge_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `recipe_stats_${ts}.json`);

  // conservative: aggregate existing nanobot action artifacts to build simple stats
  const toolsDir = path.join(process.cwd(), 'tools');
  const stats = { generated: ts, recipes: [] };
  try{
    const files = fs.readdirSync(toolsDir).filter(f=>f.startsWith('action_'));
    const map = {};
    for (const f of files){
      try{
        const txt = fs.readFileSync(path.join(toolsDir,f),'utf8');
        const j = JSON.parse(txt);
        const name = j.action || 'unknown';
        map[name] = (map[name]||0)+1;
      }catch(e){}
    }
    for (const k of Object.keys(map)) stats.recipes.push({ recipe:k, runs: map[k] });
  }catch(e){}
  fs.writeFileSync(outPath, JSON.stringify(stats, null, 2), 'utf8');
  console.log('[recipe_evolver] wrote', outPath);
  process.exit(0);
})();
