#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT, { recursive: true });

const envFiles = ['.env','.env.example'];
const report = { found: {}, missing: [], usedVars: [] };

for (const f of envFiles){
  const p = path.resolve(__dirname, '..', f);
  if (fs.existsSync(p)) report.found[f] = fs.readFileSync(p,'utf8').split('\n').slice(0,200).join('\n');
}

// scan src for import.meta.env references
const src = path.resolve(__dirname, '..', 'src');
function walk(dir){
  const out = [];
  for (const e of fs.readdirSync(dir)){
    const p = path.join(dir,e);
    if (fs.statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
if (fs.existsSync(src)){
  const files = walk(src).filter(f=>f.endsWith('.ts')||f.endsWith('.tsx')||f.endsWith('.js')||f.endsWith('.jsx'));
  for (const f of files){
    const txt = fs.readFileSync(f,'utf8');
    const matches = Array.from(txt.matchAll(/import\.meta\.env\.([A-Za-z0-9_]+)/g)).map(m=>m[1]);
    report.usedVars.push(...matches.map(v=>({file:f, var:v})));    
  }
}

fs.writeFileSync(path.join(OUT,'env.json'), JSON.stringify(report,null,2));
console.log('env report written to tools/health_artifacts/env.json');
