/*
  static_api_server.cjs
  - Dependency-free Node server (http/fs) to serve `dist/` with .br/.gz preference
  - Small JSON API: /api/health, /api/create-checkout-session
  - Uses Stripe SDK when STRIPE_SECRET_KEY is provided; otherwise returns simulated sessionUrl
  - Graceful shutdown, simple logging, and safe JSON parsing
*/

// Defensive: drop DEBUG-like env vars that contain URLs to avoid path-to-regexp style library errors
for (const k of Object.keys(process.env)) {
  if (k.startsWith('DEBUG') && typeof process.env[k] === 'string' && /https?:\/\//.test(process.env[k])) {
    delete process.env[k];
  }
}

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff'
};

const DIST = path.join(__dirname, 'dist');
const HOST = '127.0.0.1';
const PORT = parseInt(process.env.PORT || '8080', 10);
const SERVER_NAME = 'static_api_server';

function log(...args) { console.log(new Date().toISOString(), ...args); }

function safeJsonParse(str) {
  try { return JSON.parse(str); } catch (e) { return null; }
}

function sendJson(res, obj, code = 200) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function sendFileStream(res, filePath, headers = {}) {
  fs.stat(filePath, (err, st) => {
    if (err) return sendNotFound(res);
    const stream = fs.createReadStream(filePath);
    res.writeHead(200, Object.assign({ 'Content-Length': st.size }, headers));
    stream.pipe(res);
    stream.on('error', (e) => { log('stream error', e); try { res.end(); } catch {} });
  });
}

function sendNotFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
}

async function handleApi(req, res, parsed) {
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  if (parsed.pathname === '/api/health') {
    return sendJson(res, { status: 'ok', server: SERVER_NAME });
  }

  if (parsed.pathname === '/api/create-checkout-session' && req.method === 'POST') {
    // Collect body safely
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 1e6) { // 1MB limit
        res.writeHead(413, { 'Content-Type': 'text/plain' });
        return res.end('Payload too large');
      }
    }
    const payload = safeJsonParse(body) || {};
    const planId = payload.planId;

    if (process.env.STRIPE_SECRET_KEY) {
      try {
        const Stripe = require('stripe');
        const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
        const priceMap = {
          pro: process.env.STRIPE_PRICE_PRO,
          starter: process.env.STRIPE_PRICE_STARTER
        };
        const priceId = priceMap[planId];
        if (!priceId) return sendJson(res, { error: 'Unknown plan or missing STRIPE_PRICE_* env var' }, 400);

        const session = await stripe.checkout.sessions.create({
          line_items: [{ price: priceId, quantity: 1 }],
          mode: 'subscription',
          success_url: process.env.SUCCESS_URL || `http://${HOST}:${PORT}/?checkout=success`,
          cancel_url: process.env.CANCEL_URL || `http://${HOST}:${PORT}/?checkout=cancel`
        });

        return sendJson(res, { sessionUrl: session.url });
      } catch (err) {
        log('stripe error', err && err.message ? err.message : err);
        return sendJson(res, { error: 'stripe_error', detail: err && err.message }, 500);
      }
    }

    // Simulated URL for local testing
    const fake = `https://example.com/fake-checkout?plan=${encodeURIComponent(planId||'unknown')}`;
    return sendJson(res, { sessionUrl: fake });
  }

  return sendNotFound(res);
}

function contentTypeFor(ext) { return mime[ext.toLowerCase()] || 'application/octet-stream'; }

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  const parsed = url.parse(req.url || '/', true);
  res.setHeader('X-Server', SERVER_NAME);

  try {
    // API routing
    if (parsed.pathname && parsed.pathname.startsWith('/api/')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      await handleApi(req, res, parsed);
      log(req.method, parsed.pathname, res.statusCode || 200, `${Date.now()-start}ms`);
      return;
    }

    // Map to dist
    let safePath = parsed.pathname || '/';
    if (safePath.endsWith('/')) safePath += 'index.html';
    let filePath = path.join(DIST, decodeURIComponent(safePath.replace(/^\/+/, '')));

    // Prevent path traversal
    if (!filePath.startsWith(DIST)) return sendNotFound(res);

    const accept = req.headers['accept-encoding'] || '';
    const ext = path.extname(filePath);

    // Prefer brotli
    if (accept.includes('br') && fs.existsSync(filePath + '.br')) {
      res.setHeader('Content-Encoding', 'br');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Type', contentTypeFor(ext));
      // caching
      if (ext === '.html') res.setHeader('Cache-Control', 'no-cache'); else res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      sendFileStream(res, filePath + '.br');
      log(req.method, parsed.pathname, 'served .br', `${Date.now()-start}ms`);
      return;
    }

    // gzip
    if (accept.includes('gzip') && fs.existsSync(filePath + '.gz')) {
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Type', contentTypeFor(ext));
      if (ext === '.html') res.setHeader('Cache-Control', 'no-cache'); else res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      sendFileStream(res, filePath + '.gz');
      log(req.method, parsed.pathname, 'served .gz', `${Date.now()-start}ms`);
      return;
    }

    // Raw file
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.setHeader('Content-Type', contentTypeFor(ext));
      if (ext === '.html') res.setHeader('Cache-Control', 'no-cache'); else res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      sendFileStream(res, filePath);
      log(req.method, parsed.pathname, 'served file', `${Date.now()-start}ms`);
      return;
    }

    // fallback to index.html
    const index = path.join(DIST, 'index.html');
    if (fs.existsSync(index)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      sendFileStream(res, index);
      log(req.method, parsed.pathname, 'served index', `${Date.now()-start}ms`);
      return;
    }

    sendNotFound(res);
  } catch (err) {
    log('request error', err && err.message ? err.message : err);
    try { res.writeHead(500).end('Server error'); } catch (e) {}
  }
});

server.listen(PORT, HOST, () => log(`listening http://${HOST}:${PORT}`));

function shutdown() {
  log('shutting down...');
  server.close(() => { log('server closed'); process.exit(0); });
  setTimeout(() => { log('force exit'); process.exit(1); }, 5000);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

module.exports = { server };
