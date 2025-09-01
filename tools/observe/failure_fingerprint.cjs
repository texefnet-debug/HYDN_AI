#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

(function(){
  const logsDir = path.join(__dirname, '..');
  const srcFiles = [
    path.join(__dirname, '..', 'health_artifacts', 'ui_console.log'),
    path.join(__dirname, '..', 'health_artifacts', 'ui_results.json')
  ];
  const outDir = path.join(__dirname, '..', 'observe_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `fingerprints_${ts}.json`);

  const data = [];
  for (const f of srcFiles){
    try{
      const txt = fs.readFileSync(f,'utf8');
      // crude extraction: split by lines and collect ERROR/TypeError lines
      const lines = txt.split(/\r?\n/);
      for (const L of lines){
        if (!L) continue;
        if (/error|Error|TypeError|Uncaught/.test(L)){
          const h = crypto.createHash('sha1').update(L).digest('hex').slice(0,12);
          data.push({ line: L, fingerprint: h });
        }
      }
    }catch(e){ }
  }
  fs.writeFileSync(outPath, JSON.stringify({ generated: ts, items: data }, null, 2), 'utf8');
  console.log('[failure_fingerprint] wrote', outPath);
  process.exit(0);
})();
