#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT, { recursive: true });

const logFiles = ['server.log','static_server.stdout.log','static_server.stderr.log','CHECK IT DUMBASS.log','CHECK IT DUMBASS - Copy.log','tools/console_capture.log'];
const repo = path.resolve(__dirname, '..');
const out = { generated: new Date().toISOString(), files: {} };
for (const f of logFiles){
  const p = path.join(repo, f);
  if (fs.existsSync(p)){
    const lines = fs.readFileSync(p,'utf8').split('\n');
    out.files[f] = lines.slice(-200);
  }
}
fs.writeFileSync(path.join(OUT,'logs.json'), JSON.stringify(out,null,2));
console.log('logs collected to tools/health_artifacts/logs.json');
