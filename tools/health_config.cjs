#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT, { recursive: true });

const repo = path.resolve(__dirname, '..');
const files = ['vite.config.ts','playwright.config.ts','tsconfig.json'];
const out = {};
for (const f of files){
  const p = path.join(repo,f);
  if (fs.existsSync(p)) out[f] = fs.readFileSync(p,'utf8').slice(0,2000);
}
fs.writeFileSync(path.join(OUT,'config.json'), JSON.stringify(out,null,2));
console.log('config snapshot written to tools/health_artifacts/config.json');
