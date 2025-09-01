#!/usr/bin/env node
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const ROOT = path.resolve(__dirname, '..', 'dist');

const PORT = parseInt(process.env.SPA_PREVIEW_PORT || '8081', 10);

function send404(res){ res.statusCode = 404; res.end('Not Found'); }

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.wasm': 'application/wasm'
};

function sendFile(res, filePath, headers={}){
  try{
    // If serving a precompressed brotli file (ends with .br), derive the original extension
    let ext = path.extname(filePath).toLowerCase();
    if (ext === '.br') {
      const base = filePath.slice(0, -3);
      ext = path.extname(base).toLowerCase();
    }
    const ct = MIME[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', ct);
    for (const k of Object.keys(headers)) res.setHeader(k, headers[k]);
    const s = fs.createReadStream(filePath);
    s.on('error', ()=>send404(res));
    s.pipe(res);
  }catch(e){ send404(res); }
}

const server = http.createServer((req, res)=>{
  const u = url.parse(req.url || '/').pathname || '/';
  // prevent directory traversal
  const safe = path.normalize(u).replace(/^\.+/,'');
  const abs = path.join(ROOT, safe);
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()){
    // check for precompressed brotli file
    const accept = (req.headers['accept-encoding']||'');
    const brPath = abs + '.br';
    if (accept.includes('br') && fs.existsSync(brPath)){
      return sendFile(res, brPath, { 'Content-Encoding': 'br' });
    }
    return sendFile(res, abs);
  }
  // serve index.html for non-api GETs
  if (req.method === 'GET' && !u.startsWith('/api') && !u.startsWith('/tools')){
    const idx = path.join(ROOT, 'index.html');
    if (fs.existsSync(idx)){
      const brIdx = idx + '.br';
      const accept = (req.headers['accept-encoding']||'');
      if (accept.includes('br') && fs.existsSync(brIdx)) return sendFile(res, brIdx, { 'Content-Encoding': 'br' });
      return sendFile(res, idx);
    }
  }
  send404(res);
});

server.listen(PORT, '127.0.0.1', ()=>{ console.log('[spa_preview] serving', ROOT, 'on 127.0.0.1 port', PORT); });
