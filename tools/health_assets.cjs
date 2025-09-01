#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT, { recursive: true });

const repoRoot = path.resolve(__dirname, '..');
const indexSrc = path.join(repoRoot, 'index.html');
const distIndex = path.join(repoRoot, 'dist', 'index.html');
const report = { generated: new Date().toISOString(), warnings: [], errors: [], assets: [] };

if (fs.existsSync(indexSrc)){
  const txt = fs.readFileSync(indexSrc,'utf8');
  if (/assets\/index-.*\.css/.test(txt)) report.warnings.push('index.html contains hardcoded fingerprinted CSS preload');
}

if (fs.existsSync(distIndex)){
  const txt = fs.readFileSync(distIndex,'utf8');
  const matches = Array.from(txt.matchAll(/href="\/assets\/(.*?)"/g)).map(m=>m[1]);
  for (const m of matches){
    const p = path.join(repoRoot,'dist','assets',m);
    report.assets.push({ file: m, exists: fs.existsSync(p) });
    if (!fs.existsSync(p)) report.errors.push(`dist asset missing: ${m}`);
  }
}

fs.writeFileSync(path.join(OUT,'assets.json'), JSON.stringify(report,null,2));
console.log('assets report written to tools/health_artifacts/assets.json');
