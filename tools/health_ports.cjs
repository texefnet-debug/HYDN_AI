#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.resolve(__dirname, 'health_artifacts');
fs.mkdirSync(OUT_DIR, { recursive: true });

const services = [
  { name: 'dev', url: 'http://127.0.0.1:8080' },
  { name: 'preview-4173', url: 'http://127.0.0.1:4173' },
  { name: 'preview-4174', url: 'http://127.0.0.1:4174' },
  { name: 'preview-5174', url: 'http://127.0.0.1:5174' },
  { name: 'ml', url: 'http://127.0.0.1:9876' },
  { name: 'generator', url: 'http://127.0.0.1:9880' },
  { name: 'webhook', url: 'http://127.0.0.1:9980' },
];

const timeout = (ms) => new Promise((r) => setTimeout(r, ms));

async function checkUrl(url, ms = 3000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  const start = Date.now();
  try {
    const res = await fetch(url, { method: 'GET', signal: controller.signal });
    const time = Date.now() - start;
    clearTimeout(id);
    return { ok: res.ok, status: res.status, time };
  } catch (err) {
    clearTimeout(id);
    return { ok: false, error: String(err) };
  }
}

(async function main(){
  const results = {};
  for (const s of services) {
    try {
      const r = await checkUrl(s.url).catch(e=>({ ok:false, error:String(e)}));
      results[s.name] = { url: s.url, ...r };
    } catch (e) {
      results[s.name] = { url: s.url, ok: false, error: String(e) };
    }
  }

  const out = { generated: new Date().toISOString(), results };
  fs.writeFileSync(path.join(OUT_DIR, 'ports.json'), JSON.stringify(out, null, 2));
  console.log('ports check written to tools/health_artifacts/ports.json');
  process.exit(0);
})();
