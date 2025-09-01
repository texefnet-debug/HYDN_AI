#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

(function(){
  const outDir = path.join(__dirname, '..', 'security_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `secrets_report_${ts}.json`);
  const repoFiles = ['.env', '.env.example', 'package.json', 'src/env.ts'];
  const findings = [];
  const secretPatterns = [/AIza[0-9A-Za-z_-]{35}/, /-----BEGIN PRIVATE KEY-----/, /AKIA[0-9A-Z]{16}/];
  for (const f of repoFiles){
    try{
      const txt = fs.readFileSync(path.join(process.cwd(), f),'utf8');
      for (const p of secretPatterns){ if (p.test(txt)) findings.push({ file: f, pattern: String(p) }); }
    }catch(e){}
  }
  fs.writeFileSync(outPath, JSON.stringify({ generated: ts, findings }, null, 2), 'utf8');
  console.log('[secrets_guardian] wrote', outPath);
  process.exit(0);
})();
