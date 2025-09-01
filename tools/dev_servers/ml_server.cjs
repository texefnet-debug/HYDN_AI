#!/usr/bin/env node
// tools/dev_servers/ml_server.cjs
// Minimal ML mock server with /health and /metrics and permissive CORS
const http = require('http')
const PORT = Number(process.env.PORT || 9876)

let requests = 0
const startedAt = Date.now()

function setCors(res, req) {
  const origin = req.headers.origin || '*'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
}

function send(res, code, obj) {
  res.statusCode = code
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(obj))
}

const server = http.createServer((req, res) => {
  setCors(res, req)
  if (req.method === 'OPTIONS') return (res.statusCode = 204, res.end())
  requests++
  if (req.url === '/health') return send(res, 200, { ok: true, service: 'ml', status: 'healthy', time: Date.now() })
  if (req.url === '/metrics') return send(res, 200, { ok: true, trainCalls: 0, analyzeCalls: 0, requests, startedAt, uptimeMs: Date.now() - startedAt })
  return send(res, 200, { ok: true, service: 'ml', info: 'dev mock' })
})

server.listen(PORT, () => {
  console.log(`[ml_server] Listening on http://127.0.0.1:${PORT}`)
})


// /* GOD_ROUTE /ready */
try {
  if (typeof app !== 'undefined' && app && app.get) {
    app.get('/ready', (req, res) => { res.json({ ok: true, ready: true }) })
  }
} catch {}
