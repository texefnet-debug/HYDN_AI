#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT, { recursive: true });

const endpoints = [
  { name: 'ml-health', url: 'http://127.0.0.1:9876/health' },
  { name: 'ml-metrics', url: 'http://127.0.0.1:9876/metrics' },
  { name: 'generator-root', url: 'http://127.0.0.1:9880/' },
  { name: 'generator-templates', url: 'http://127.0.0.1:9880/templates' },
  { name: 'webhook-metrics', url: 'http://127.0.0.1:9980/metrics' },
];

async function run(){
  const out = { generated: new Date().toISOString(), results: {} };
  for (const e of endpoints){
    try{
      const res = await fetch(e.url, { method: 'GET' });
      const ct = res.headers.get('content-type')||'';
      let body = null;
      try{ body = ct.includes('json') ? await res.json() : await res.text(); }catch(err){ body = await res.text().catch(()=>null) }
      out.results[e.name] = { url: e.url, status: res.status, ok: res.ok, type: ct, body: typeof body==='string'?body.slice(0,1000):body };
    }catch(err){ out.results[e.name] = { url: e.url, ok:false, error: String(err) } }
  }
  fs.writeFileSync(path.join(OUT,'api.json'), JSON.stringify(out,null,2));
  console.log('api probes written to tools/health_artifacts/api.json');
}

run().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
