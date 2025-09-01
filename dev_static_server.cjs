const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const dist = path.join(__dirname, 'dist');
const port = process.env.PORT || 8080;

function sendFile(res, filePath, encoding, headers = {}) {
  fs.stat(filePath, (err, stat) => {
    if (err) return res.writeHead(404).end('Not found');
    res.writeHead(200, Object.assign({ 'Content-Length': stat.size }, headers));
    fs.createReadStream(filePath).pipe(res);
  });
}

function notFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
}

async function handleApi(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  if (req.method === 'POST' && req.url === '/api/create-checkout-session') {
    // collect body
    let body = '';
    for await (const chunk of req) body += chunk;
    let payload = {};
    try { payload = JSON.parse(body || '{}') } catch (e) {}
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
        if (!priceId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Unknown plan or missing STRIPE_PRICE_*' }));
        }
        const session = await stripe.checkout.sessions.create({
          line_items: [{ price: priceId, quantity: 1 }],
          mode: 'subscription',
          success_url: process.env.SUCCESS_URL || `http://localhost:${port}/?checkout=success`,
          cancel_url: process.env.CANCEL_URL || `http://localhost:${port}/?checkout=cancel`
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ sessionUrl: session.url }));
      } catch (err) {
        console.error('Stripe error', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: err.message }));
      }
    }

    // Simulated session for local testing
    const fakeUrl = `https://example.com/fake-checkout?plan=${encodeURIComponent(planId || 'unknown')}`;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ sessionUrl: fakeUrl }));
    return;
  }

  return notFound(res);
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url);
  // simple API routing
  if (parsed.pathname && parsed.pathname.startsWith('/api/')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return handleApi(req, res);
  }

  // map root
  let filePath = path.join(dist, parsed.pathname === '/' ? '/index.html' : parsed.pathname || '');
  const accept = (req.headers['accept-encoding'] || '');

  if (fs.existsSync(dist) && filePath.startsWith(dist)) {
    // try br
    if (accept.includes('br') && fs.existsSync(filePath + '.br')) {
      const ext = path.extname(filePath);
      const headers = { 'Content-Encoding': 'br', 'Vary': 'Accept-Encoding' };
      if (ext === '.html') headers['Cache-Control'] = 'no-cache'; else headers['Cache-Control'] = 'public, max-age=31536000, immutable';
      return sendFile(res, filePath + '.br', null, headers);
    }
    // try gzip
    if ((req.headers['accept-encoding'] || '').includes('gzip') && fs.existsSync(filePath + '.gz')) {
      const ext = path.extname(filePath);
      const headers = { 'Content-Encoding': 'gzip', 'Vary': 'Accept-Encoding' };
      if (ext === '.html') headers['Cache-Control'] = 'no-cache'; else headers['Cache-Control'] = 'public, max-age=31536000, immutable';
      return sendFile(res, filePath + '.gz', null, headers);
    }
    // serve file if exists
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath);
      const headers = { 'Vary': 'Accept-Encoding' };
      if (ext === '.html') headers['Cache-Control'] = 'no-cache'; else headers['Cache-Control'] = 'public, max-age=31536000, immutable';
      return sendFile(res, filePath, null, headers);
    }
  }

  // fallback to index.html
  const index = path.join(dist, 'index.html');
  if (fs.existsSync(index)) return sendFile(res, index, null, { 'Content-Type': 'text/html' });
  notFound(res);
});

server.listen(port, '127.0.0.1', () => console.log(`dev static server listening: http://127.0.0.1:${port}`));
