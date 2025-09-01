const http = require('http')
const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

const dist = path.join(__dirname, 'dist')
const port = process.env.PORT || 8080

function getMime(ext) {
  return {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  }[ext] || 'application/octet-stream'
}

const server = http.createServer((req, res) => {
  const url = req.url === '/' ? '/index.html' : req.url
  const filePath = path.join(dist, decodeURIComponent(url))
  if (!filePath.startsWith(dist)) {
    res.statusCode = 403
    return res.end('Forbidden')
  }
  if (!fs.existsSync(filePath)) {
    res.statusCode = 404
    return res.end('Not found')
  }

  const accept = req.headers['accept-encoding'] || ''
  if (accept.includes('br') && fs.existsSync(filePath + '.br')) {
    res.writeHead(200, {
      'Content-Encoding': 'br',
      'Content-Type': getMime(path.extname(filePath)),
      'Vary': 'Accept-Encoding',
      'Cache-Control': filePath.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable'
    })
    fs.createReadStream(filePath + '.br').pipe(res)
    return
  }
  if (accept.includes('gzip') && fs.existsSync(filePath + '.gz')) {
    res.writeHead(200, {
      'Content-Encoding': 'gzip',
      'Content-Type': getMime(path.extname(filePath)),
      'Vary': 'Accept-Encoding',
      'Cache-Control': filePath.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable'
    })
    fs.createReadStream(filePath + '.gz').pipe(res)
    return
  }

  res.writeHead(200, { 'Content-Type': getMime(path.extname(filePath)) })
  fs.createReadStream(filePath).pipe(res)
})

server.listen(port, () => console.log(`simple static server listening: http://127.0.0.1:${port}`))
