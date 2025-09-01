#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT, { recursive: true });

// Simple heuristic: search built files and source for ws:// or wss:// occurrences
const repo = path.resolve(__dirname, '..');
const files = [];
function walk(dir){
  for (const e of fs.readdirSync(dir)){
    const p = path.join(dir,e);
    if (fs.statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
}
walk(repo);
const hits = [];
for (const f of files){
  if (f.endsWith('.js')||f.endsWith('.ts')||f.endsWith('.html')){
    const txt = fs.readFileSync(f,'utf8');
    if (/wss?:\/\//.test(txt)) hits.push({file:f, sample: txt.match(/wss?:\/\/[^"]+/g)?.slice(0,5) });
  }
}
fs.writeFileSync(path.join(OUT,'ws.json'), JSON.stringify({generated:new Date().toISOString(), hits},null,2));
console.log('ws scan written to tools/health_artifacts/ws.json');
