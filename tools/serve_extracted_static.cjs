const http = require('http');
const path = require('path');
const fs = require('fs');
const url = require('url');
const root = path.join(__dirname, 'extracted');
const port = process.env.PORT || 8080;

function contentType(ext) {
  switch (ext) {
    case '.html': return 'text/html';
    case '.js': return 'application/javascript';
    case '.css': return 'text/css';
    case '.svg': return 'image/svg+xml';
    case '.json': return 'application/json';
    case '.png': return 'image/png';
    case '.jpg': return 'image/jpeg';
    default: return 'application/octet-stream';
  }
}

const server = http.createServer((req, res) => {
  try {
    let pathname = decodeURIComponent(url.parse(req.url || '/').pathname || '/');
    if (pathname === '/') pathname = '/index.fixed.html';
    const filePath = path.join(root, pathname.replace(/^\//, ''));
    if (!filePath.startsWith(root)) return res.writeHead(403).end('Forbidden');
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': contentType(ext) });
    fs.createReadStream(filePath).pipe(res);
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end(String(e.stack || e));
  }
});

server.listen(port, () => console.log(`Static extractor server listening on http://localhost:${port}`));
