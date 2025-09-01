#!/usr/bin/env node
const http = require('http');
const fs = require('fs');
const path = require('path');
const mime = require('mime');

const port = parseInt(process.env.PORT || process.env.SPA_PREVIEW_PORT || '8081', 10);
const dist = path.resolve(__dirname, '..', 'dist');

function sendFile(res, filePath, enc) {
  try {
    const stat = fs.statSync(filePath);
    res.setHeader('Content-Length', String(stat.size));
    if (enc) res.setHeader('Content-Encoding', enc);
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  } catch (e) {
    res.statusCode = 404;
    res.end('Not Found');
  }
}

const server = http.createServer((req, res) => {
  try {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    // Prevent path traversal
    if (urlPath.includes('..')) { res.statusCode = 400; return res.end('Bad Request'); }

    // Map root to index
    let rel = urlPath === '/' ? '/index.html' : urlPath;
    let filePath = path.join(dist, rel);

    // If path has no extension, treat as SPA route -> serve index.html
    const last = rel.split('/').pop();
    if (!last || last.indexOf('.') === -1) {
      filePath = path.join(dist, 'index.html');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return sendFile(res, filePath, null);
    }

    // Serve precompressed Brotli if available and accepted
    const accept = req.headers['accept-encoding'] || '';
    if (accept.includes('br')) {
      const br = filePath + '.br';
      if (fs.existsSync(br)) {
        res.setHeader('Content-Type', mime.getType(filePath) || 'application/octet-stream');
        return sendFile(res, br, 'br');
      }
    }
    // Serve gzip if available
    if (accept.includes('gzip')) {
      const gz = filePath + '.gz';
      if (fs.existsSync(gz)) {
        res.setHeader('Content-Type', mime.getType(filePath) || 'application/octet-stream');
        return sendFile(res, gz, 'gzip');
      }
    }

    if (!fs.existsSync(filePath)) {
      // fallback to index.html for SPA
      const idx = path.join(dist, 'index.html');
      if (fs.existsSync(idx)) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return sendFile(res, idx, null);
      }
      res.statusCode = 404; return res.end('Not Found');
    }

    res.setHeader('Content-Type', mime.getType(filePath) || 'application/octet-stream');
    return sendFile(res, filePath, null);
  } catch (e) {
    res.statusCode = 500; res.end('Server error');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('spa_fallback_server listening on http://127.0.0.1:' + port);
});
