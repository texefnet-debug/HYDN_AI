#!/usr/bin/env node
// tools/diagnostics/cors_probe.cjs
// Probe endpoints with an Origin header and report CORS headers
const http = require('http')
const { URL } = require('url')

const ORIGIN = process.env.ORIGIN || 'http://localhost:8080'
const targets = [
  process.env.ML || 'http://127.0.0.1:9876/',
  process.env.GEN || 'http://127.0.0.1:9880/generated',
  process.env.WEBHOOK || 'http://127.0.0.1:9980/metrics'
]

function get(urlStr) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr)
    const req = http.request({ hostname: u.hostname, port: u.port, path: u.pathname + (u.search||''), method: 'GET', headers: { Origin: ORIGIN } }, res => {
      const ao = res.headers['access-control-allow-origin'] || null
      const am = res.headers['access-control-allow-methods'] || null
      const ah = res.headers['access-control-allow-headers'] || null
      resolve({ url: urlStr, status: res.statusCode, allowOrigin: ao, allowMethods: am, allowHeaders: ah })
    })
    req.on('error', err => resolve({ url: urlStr, error: String(err) }))
    req.end()
  })
}

async function run() {
  const results = []
  for (const t of targets) results.push(await get(t))
  console.log(JSON.stringify({ origin: ORIGIN, results }, null, 2))
}

run().catch(e => { console.error(e); process.exit(1) })

