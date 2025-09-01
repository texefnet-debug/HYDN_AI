#!/usr/bin/env node
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const OUT = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT, { recursive: true });

const steps = [
  { name: 'ports', cmd: ['node', 'tools/health_ports.cjs'] },
  { name: 'api', cmd: ['node', 'tools/health_api.cjs'] },
  { name: 'env', cmd: ['node', 'tools/health_env.cjs'] },
  { name: 'assets', cmd: ['node', 'tools/health_assets.cjs'] },
  { name: 'ui', cmd: ['node', 'tools/health_ui_playwright.cjs'] },
  { name: 'logs', cmd: ['node', 'tools/health_logs.cjs'] },
];

const summary = { generated: new Date().toISOString(), steps: {} };

for (const s of steps) {
  console.log('Running', s.name);
  const res = spawnSync(s.cmd[0], s.cmd.slice(1), { stdio: 'pipe', encoding: 'utf8', cwd: path.resolve(__dirname, '..') });
  fs.writeFileSync(path.join(OUT, `${s.name}.log`), res.stdout + '\n' + res.stderr);
  summary.steps[s.name] = { status: res.status === 0 ? 'ok' : 'fail', code: res.status };
}

fs.writeFileSync(path.join(OUT, 'health_report.json'), JSON.stringify(summary, null, 2));
// basic markdown summary
const md = [`# Health report`, `Generated: ${summary.generated}`, ''];
for (const [k,v] of Object.entries(summary.steps)) md.push(`- ${k}: ${v.status} (${v.code})`);
fs.writeFileSync(path.join(OUT, 'health_report.md'), md.join('\n'));
// run compaction to archive large raw artifacts and produce minimal summaries
try{
  const cp = require('child_process').spawnSync('node', [path.join(__dirname,'health_compact.cjs')], { cwd: path.resolve(__dirname), encoding: 'utf8' });
  if (cp.stdout) console.log(cp.stdout);
  if (cp.stderr) console.error(cp.stderr);
}catch(e){ console.warn('health_compact failed', e && e.message); }
console.log('Health run complete. Artifacts in tools/health_artifacts/ (compacted)');
process.exit(0);
