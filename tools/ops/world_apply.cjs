#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

(function(){
  const cfgPath = path.join(process.cwd(), 'ops.world.yaml');
  const outDir = path.join(__dirname, '..', 'ops_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `world_apply_${ts}.json`);
  const report = { generated: ts };
  try{
    const txt = fs.readFileSync(cfgPath,'utf8');
    const cfg = yaml.load(txt);
    // apply basic .env.example changes
    const envPath = path.join(process.cwd(), '.env.example');
    let envTxt = '';
    try{ envTxt = fs.readFileSync(envPath,'utf8'); }catch(e){ envTxt = ''; }
    envTxt = envTxt.replace(/VITE_ML_URL=.*$/m, `VITE_ML_URL=http://127.0.0.1:${cfg.services.ml}`);
    envTxt = envTxt.replace(/VITE_GENERATOR_URL=.*$/m, `VITE_GENERATOR_URL=http://127.0.0.1:${cfg.services.generator}`);
    fs.writeFileSync(envPath, envTxt, 'utf8');
    report.appliedTo = { env: envPath };
  }catch(e){ report.error = String(e && e.message); }
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('[world_apply] wrote', outPath);
  process.exit(0);
})();
