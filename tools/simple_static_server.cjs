#!/usr/bin/env node
const http = require('http')
const fs = require('fs')
const path = require('path')

const dist = path.join(__dirname, '..', 'dist')
const port = process.env.PORT || 8080

function contentType(filename) {
  const ext = path.extname(filename).toLowerCase()
  switch (ext) {
    case '.html': return 'text/html; charset=utf-8'
    case '.js': return 'application/javascript; charset=utf-8'
    case '.css': return 'text/css; charset=utf-8'
    case '.json': return 'application/json'
    case '.png': return 'image/png'
    case '.jpg': case '.jpeg': return 'image/jpeg'
    case '.svg': return 'image/svg+xml'
    case '.woff2': return 'font/woff2'
    default: return 'application/octet-stream'
  }
}

const server = http.createServer((req, res) => {
  try {
    let reqPath = decodeURIComponent(new URL(req.url, `http://localhost`).pathname)
    if (reqPath === '/') reqPath = '/index.html'
    const accept = (req.headers['accept-encoding'] || '')
    const fileBase = path.join(dist, reqPath)

    // Security: ensure path is inside dist
    if (!fileBase.startsWith(dist)) {
      res.writeHead(403)
      return res.end('forbidden')
    }

    // Prefer serving uncompressed .js when present to allow patched artifacts to take effect locally.
    // Only serve compressed .br/.gz for non-js files or when the uncompressed file is missing.
    if (!(fileBase.endsWith('.js') && fs.existsSync(fileBase))) {
      if (accept.includes('br') && fs.existsSync(fileBase + '.br')) {
        res.writeHead(200, {
          'Content-Type': contentType(fileBase),
          'Content-Encoding': 'br',
          'Vary': 'Accept-Encoding',
          'Cache-Control': fileBase.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable'
        })
        return fs.createReadStream(fileBase + '.br').pipe(res)
      }
      if (accept.includes('gzip') && fs.existsSync(fileBase + '.gz')) {
        res.writeHead(200, {
          'Content-Type': contentType(fileBase),
          'Content-Encoding': 'gzip',
          'Vary': 'Accept-Encoding',
          'Cache-Control': fileBase.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable'
        })
        return fs.createReadStream(fileBase + '.gz').pipe(res)
      }
    }

    if (fs.existsSync(fileBase) && fs.statSync(fileBase).isFile()) {
      res.writeHead(200, {
        'Content-Type': contentType(fileBase),
        'Cache-Control': fileBase.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable'
      })
      return fs.createReadStream(fileBase).pipe(res)
    }

    // fallback to index.html for SPA routes
    const indexFile = path.join(dist, 'index.html')
    if (fs.existsSync(indexFile)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
      return fs.createReadStream(indexFile).pipe(res)
    }

    res.writeHead(404)
    res.end('not found')
  } catch (e) {
    res.writeHead(500)
    res.end('server error')
  }
})

server.listen(port, '127.0.0.1', () => console.log(`simple static server listening http://127.0.0.1:${port}`))

process.on('SIGINT', () => { server.close(); process.exit(0) })
