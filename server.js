const express = require('express')
const path = require('path')
const fs = require('fs')

const app = express()
const dist = path.join(__dirname, 'dist')

// Serve .br/.gz precompressed files when available
app.get('*', (req, res, next) => {
  const accept = req.headers['accept-encoding'] || ''
  let filePath = path.join(dist, req.path === '/' ? '/index.html' : req.path)
  if (fs.existsSync(dist) && filePath.startsWith(dist)) {
    // try br then gz
    if (accept.includes('br') && fs.existsSync(filePath + '.br')) {
      res.setHeader('Content-Encoding', 'br')
      res.setHeader('Vary', 'Accept-Encoding')
      res.type(path.extname(filePath))
      // caching
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache')
      } else {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      }
      return fs.createReadStream(filePath + '.br').pipe(res)
    }
    if (accept.includes('gzip') && fs.existsSync(filePath + '.gz')) {
      res.setHeader('Content-Encoding', 'gzip')
      res.setHeader('Vary', 'Accept-Encoding')
      res.type(path.extname(filePath))
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache')
      } else {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      }
      return fs.createReadStream(filePath + '.gz').pipe(res)
    }
  }
  next()
})

// fallback to static files
app.use(express.static(dist, { index: 'index.html' }))

const port = process.env.PORT || 8080
app.listen(port, () => console.log(`static prod server listening: http://127.0.0.1:${port}`))
