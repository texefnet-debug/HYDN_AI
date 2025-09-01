#!/usr/bin/env node
// tools/nanobot_autopilot.cjs
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const INTERVAL_MS = Number(process.env.NANOBOT_AUTOPILOT_INTERVAL_MS || 60000);
const AUTO_APPLY = process.env.NANOBOT_AUTO_APPLY === '1';
const ALLOW_FIX = process.env.NANOBOT_ALLOW_FIX === '1';

function runMlMonster(){
  const r = spawnSync('node', [path.join(__dirname,'..','services','ml_monster.js')], { encoding: 'utf8' });
  const outDir = path.join(__dirname, 'ml_autopilot_logs');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const p = path.join(outDir, `ml_run_${Date.now()}.json`);
  fs.writeFileSync(p, JSON.stringify({ stdout: r.stdout, stderr: r.stderr, status: r.status }, null, 2));
  console.log('[autopilot] ml run wrote', p);
}

function runLoop(){
  console.log('[autopilot] starting loop, interval', INTERVAL_MS, 'autoApply', AUTO_APPLY, 'allowFix', ALLOW_FIX);
  runMlMonster();
  setInterval(()=>{
    runMlMonster();
  }, INTERVAL_MS);
}

if (require.main === module) runLoop();

module.exports = { runLoop, runMlMonster };
