#!/usr/bin/env node
// tools/dev_servers/static_dist_server.cjs
// Minimal static server for dist/ with SPA fallback and permissive CORS for dev
const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = Number(process.env.PORT || 8080)
const ROOT = path.resolve(process.cwd(), 'dist')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8'
}

function setCors(res, req) {
  const origin = req.headers.origin || '*'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
}

function send(res, code, body, type) {
  res.statusCode = code
  if (type) res.setHeader('Content-Type', type)
  res.end(body)
}

function serveFile(res, filePath) {
  const ext = path.extname(filePath)
  const type = MIME[ext] || 'application/octet-stream'
  fs.createReadStream(filePath)
    .on('open', () => { res.writeHead(200, { 'Content-Type': type }) })
    .on('error', () => send(res, 404, 'Not Found', 'text/plain; charset=utf-8'))
    .pipe(res)
}

const server = http.createServer((req, res) => {
  setCors(res, req)
  if (req.method === 'OPTIONS') return send(res, 204, '')

  // Normalize and prevent path traversal
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
  const safePath = path.normalize(urlPath).replace(/^\\+|^\/+/, '/')
  let filePath = path.join(ROOT, safePath)

  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      return serveFile(res, filePath)
    }
    // If directory or missing, try index.html within
    const indexPath = path.join(ROOT, 'index.html')
    if (fs.existsSync(indexPath)) return serveFile(res, indexPath)
    return send(res, 404, 'Not Found', 'text/plain; charset=utf-8')
  } catch (e) {
    return send(res, 500, 'Server Error', 'text/plain; charset=utf-8')
  }
})

server.listen(PORT, () => {
  console.log(`[static_dist_server] Serving ${ROOT} on http://127.0.0.1:${PORT}`)
})

