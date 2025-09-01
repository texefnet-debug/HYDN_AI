#!/usr/bin/env node
// tools/dev_servers/webhook_server.cjs
// Minimal webhook server exposing /metrics and /results with permissive CORS
const http = require('http')

const PORT = Number(process.env.PORT || 9980)

let hits = 0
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
  hits++
  if (req.url === '/metrics') return send(res, 200, { ok: true, hits, startedAt, uptimeMs: Date.now() - startedAt })
  if (req.url === '/results') return send(res, 200, { ok: true, results: [] })
  return send(res, 200, { ok: true })
})

server.listen(PORT, () => {
  console.log(`[webhook_server] Listening on http://127.0.0.1:${PORT}`)
})

