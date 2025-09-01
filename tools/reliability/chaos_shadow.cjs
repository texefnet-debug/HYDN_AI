#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

(function(){
  const outDir = path.join(__dirname, '..', 'reliability_artifacts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = Date.now();
  const outPath = path.join(outDir, `chaos_results_${ts}.json`);
  const target = process.argv[2] || process.env.TARGET || 'http://localhost:8080';

  // Simple "gentle chaos" runner: runs trace_synthesizer with different env toggles and records results
  const scenarios = [
    { name: 'baseline', env: {} },
    { name: 'cors_off', env: { ALLOW_ALL_CORS: '0' } },
    { name: 'allow_all', env: { ALLOW_ALL_CORS: '1' } },
    { name: 'slow_network', env: { SIMULATE_SLOW_MS: '300' } }
  ];

  const results = { target, startedAt: ts, scenarios: [] };

  for (const s of scenarios){
    const env = Object.assign({}, process.env, s.env, { TARGET: target });
    try{
      const out = cp.spawnSync('node', [path.join(__dirname, '..', 'observe', 'trace_synthesizer.cjs'), target], { env, encoding: 'utf8', timeout: 60000 });
      results.scenarios.push({ name: s.name, status: out.status, stdout: out.stdout && out.stdout.slice(0, 20000), stderr: out.stderr && out.stderr.slice(0, 20000) });
    }catch(err){
      results.scenarios.push({ name: s.name, error: String(err && err.message) });
    }
  }

  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');
  console.log('[chaos_shadow] wrote', outPath);
  process.exit(0);
})();
