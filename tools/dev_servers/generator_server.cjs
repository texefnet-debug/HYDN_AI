#!/usr/bin/env node
// tools/dev_servers/generator_server.cjs
// Minimal generator server exposing /, /templates, /generated with permissive CORS
const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = Number(process.env.PORT || 9880)
const TEMPLATES_DIR = path.resolve(__dirname, '..', 'generator_templates')
const OUTPUT_DIR = path.resolve(__dirname, '..', 'generated')

function setCors(res, req) {
  const origin = req.headers.origin || '*'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
}

function send(res, code, body, type='application/json; charset=utf-8') {
  res.statusCode = code
  res.setHeader('Content-Type', type)
  res.end(typeof body === 'string' ? body : JSON.stringify(body))
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isFile())
}

const server = http.createServer((req, res) => {
  setCors(res, req)
  if (req.method === 'OPTIONS') return (res.statusCode = 204, res.end())
  const url = (req.url || '/').split('?')[0]
  if (url === '/') {
    const html = `\n    <html><head><title>Generator Server</title></head><body style="font-family:system-ui,Segoe UI,Roboto,Arial;padding:20px;background:#0b1220;color:#e6eef8;">\n      <h1>Generator Server</h1>\n      <p>Listening on port ${PORT}</p>\n      <ul>\n        <li><a href="/templates">/templates</a> - JSON list of templates</li>\n        <li><a href="/generated">/generated</a> - JSON list of generated artifacts</li>\n        <li>POST /generate - create files from template</li>\n      </ul>\n      <p>Templates dir: ${TEMPLATES_DIR}</p>\n      <p>Output dir: ${OUTPUT_DIR}</p>\n    </body></html>\n    `
    return send(res, 200, html, 'text/html; charset=utf-8')
  }
  if (url === '/templates') return send(res, 200, { templates: listFiles(TEMPLATES_DIR) })
  if (url === '/generated') return send(res, 200, { files: listFiles(OUTPUT_DIR) })
  if (url === '/generate' && req.method === 'POST') {
    // no-op placeholder for dev
    return send(res, 200, { ok: true })
  }
  return send(res, 404, { error: 'not found' })
})

server.listen(PORT, () => {
  console.log(`[generator_server] Listening on http://127.0.0.1:${PORT}`)
})

