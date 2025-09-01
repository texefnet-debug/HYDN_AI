const http = require('http')
const fs = require('fs')
const path = require('path')

const dist = path.join(__dirname, 'dist')
const port = process.env.PORT || 8080

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm'
}

function safeJoin(base, target) {
  const targetPath = '.' + path.normalize('/' + target)
  return path.join(base, targetPath)
}

function sendFile(res, filePath, encoding) {
  const ext = path.extname(filePath)
  const type = mime[ext] || 'application/octet-stream'
  res.setHeader('Content-Type', type)
  if (filePath.endsWith('.html')) {
    res.setHeader('Cache-Control', 'no-cache')
  } else {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  }
  if (encoding) {
    res.setHeader('Content-Encoding', encoding)
    res.setHeader('Vary', 'Accept-Encoding')
  }
  const stream = fs.createReadStream(filePath)
  stream.on('error', () => { res.statusCode = 500; res.end() })
  stream.pipe(res)
}

const server = http.createServer((req, res) => {
  try {
    const accept = (req.headers['accept-encoding'] || '')
    let reqPath = decodeURIComponent(new URL(req.url, `http://localhost`).pathname)
    if (reqPath === '/') reqPath = '/index.html'
    let filePath = safeJoin(dist, reqPath)
    if (!filePath.startsWith(dist)) { res.statusCode = 400; return res.end('Bad request') }

    // prefer br then gz
    if (accept.includes('br') && fs.existsSync(filePath + '.br')) {
      res.statusCode = 200
      return sendFile(res, filePath + '.br', 'br')
    }
    if (accept.includes('gzip') && fs.existsSync(filePath + '.gz')) {
      res.statusCode = 200
      return sendFile(res, filePath + '.gz', 'gzip')
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.statusCode = 200
      return sendFile(res, filePath, null)
    }

    // fallback 404
    res.statusCode = 404
    res.end('Not found')
  } catch (e) {
    res.statusCode = 500
    res.end('Server error')
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log(`static_server listening: http://127.0.0.1:${port}`)
})
