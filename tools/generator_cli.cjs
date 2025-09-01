#!/usr/bin/env node
const http = require('http');
const https = require('https');
const rawArgs = process.argv.slice(2);
const args = {};
rawArgs.forEach((a, i) => {
  if (a.startsWith('--')) {
    const key = a.replace(/^--/, '');
    const val = rawArgs[i+1] && !rawArgs[i+1].startsWith('--') ? rawArgs[i+1] : true;
    args[key] = val;
  }
});
const server = args.server || 'http://localhost:9880';

function fetchRaw(url, opts = {}){
  return new Promise((resolve, reject) => {
    try{
      const u = new URL(url);
      const lib = u.protocol === 'https:' ? https : http;
      const data = opts.body ? JSON.stringify(opts.body) : null;
      const headers = Object.assign({}, opts.headers || {});
      if (data && !headers['content-type'] && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
      if (data) headers['Content-Length'] = Buffer.byteLength(data);
      const r = lib.request({ method: opts.method || 'GET', hostname: u.hostname, port: u.port, path: u.pathname, headers }, res => {
        let b = '';
        res.on('data', c => b += c);
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: b }));
      });
      r.on('error', reject);
      if (data) r.write(data);
      r.end();
    }catch(e){ reject(e); }
  });
}

async function list() {
  const u = `${server.replace(/\/$/, '')}/templates`;
  const r = await fetchRaw(u);
  console.log(r.body);
}

async function generate() {
  const template = args.template || 'sample_campaign.js';
  const name = args.name || 'generated';
  const u = `${server.replace(/\/$/, '')}/generate`;
  const r = await fetchRaw(u, { method: 'POST', body: { template, name } });
  console.log(r.body);
}

(async ()=>{
  if (args.list) return list();
  if (args.generate) return generate();
  console.log('Usage: node generator_cli.cjs --list OR --generate --template=sample_campaign.js --name=foo');
})();
