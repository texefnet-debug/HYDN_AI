#!/usr/bin/env node
// tools/health/api_check.cjs
// Probe dev endpoints and write tools/health_artifacts/api.json
const fs = require('fs')
const path = require('path')
const http = require('http')

const OUTDIR = path.resolve(__dirname, '..', 'health_artifacts')
if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true })

function get(url) {
  return new Promise(resolve => {
    const req = http.get(url, res => {
      const type = res.headers['content-type'] || ''
      const ok = res.statusCode && res.statusCode >= 200 && res.statusCode < 300
      const chunks = []
      res.on('data', d => chunks.push(d))
      res.on('end', () => {
        const bodyStr = Buffer.concat(chunks).toString('utf8')
        let body = bodyStr
        try { body = JSON.parse(bodyStr) } catch {}
        resolve({ url, status: res.statusCode, ok, type, body })
      })
    })
    req.on('error', err => resolve({ url, ok: false, error: String(err) }))
  })
}

async function run() {
  const targets = {
    'ml-health': process.env.ML_HEALTH || 'http://127.0.0.1:9876/health',
    'ml-metrics': process.env.ML_METRICS || 'http://127.0.0.1:9876/metrics',
    'generator-root': process.env.GEN_ROOT || 'http://127.0.0.1:9880/',
    'generator-templates': process.env.GEN_TEMPLATES || 'http://127.0.0.1:9880/templates',
    'webhook-metrics': process.env.WEBHOOK_METRICS || 'http://127.0.0.1:9980/metrics',
  }
  const results = {}
  for (const [k, url] of Object.entries(targets)) results[k] = await get(url)
  const out = { generated: new Date().toISOString(), results }
  const file = path.join(OUTDIR, 'api.json')
  fs.writeFileSync(file, JSON.stringify(out, null, 2))
  console.log('[api_check] wrote', file)
}

run().catch(e => { console.error(e); process.exit(1) })

