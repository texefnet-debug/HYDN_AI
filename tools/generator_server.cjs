#!/usr/bin/env node

// /* NANOBOT_CORS */
app.use((req,res,next)=>{ const o=req.headers.origin||req.headers.host; if (!o) return next(); if (o.includes('localhost')||o.includes('127.0.0.1')) res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS'); res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization'); if (req.method==='OPTIONS') return res.sendStatus(204); next(); });

#!/usr/bin/env node
// shebang preserved at file top; duplicate removed

#!/usr/bin/env node
const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
let metrics = { requests: 0, generated: 0, startedAt: Date.now() };
// Ensure CORS headers are set as early as possible
/* NANOBOT_CORS_ADDED */
app.use((req, res, next) => {
  try {
    const origin = req.headers.origin || '';
    const allowed = (process.env.ALLOW_ALL_CORS === '1') ? null : ['http://localhost:8080', 'http://127.0.0.1:8080', 'http://localhost:4173', 'http://127.0.0.1:4173'];
    if (process.env.ALLOW_ALL_CORS === '1') {
      res.setHeader('Access-Control-Allow-Origin', '*');
    } else if (origin && allowed && allowed.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  } catch (err) {
    console.warn('[generator_server] CORS middleware error', err && err.message);
  }
  metrics.requests++; next();
});
app.use(bodyParser.json());

// Request logging for diagnostics
app.use((req, res, next) => {
  let body = '';
  req.on('data', (c) => { body += c.toString(); if (body.length > 1024) body = body.slice(0, 1024) + '...'; });
  req.on('end', () => {
    console.log('[GENERATOR] %s %s bodyPreview=%s', req.method, req.path, body || '<empty>');
  });
  next();
});

const PORT = process.env.GENERATOR_PORT || 9880;
const TEMPLATES_DIR = path.join(__dirname, 'generator_templates');
const OUT_DIR = path.join(__dirname, 'generated');

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

app.get('/templates', (req, res) => {
  const files = fs.readdirSync(TEMPLATES_DIR).filter(f => f.endsWith('.js') || f.endsWith('.txt'));
  res.json({ templates: files });
});

// simple HTML status page for humans
app.get('/', (req, res) => {
  res.type('html').send(`
    <html><head><title>Generator Server</title></head><body style="font-family:system-ui,Segoe UI,Roboto,Arial;padding:20px;background:#0b1220;color:#e6eef8;">
      <h1>Generator Server</h1>
      <p>Listening on port ${PORT}</p>
      <ul>
        <li><a href="/templates">/templates</a> — JSON list of templates</li>
        <li><a href="/generated">/generated</a> — JSON list of generated artifacts</li>
        <li>POST /generate — create files from template</li>
      </ul>
      <p>Templates dir: ${TEMPLATES_DIR}</p>
      <p>Output dir: ${OUT_DIR}</p>
    </body></html>
  `);
});

app.post('/generate', (req, res) => {
  const { template = 'sample_campaign.js', name = 'generated' } = req.body || {};
  const tplPath = path.join(TEMPLATES_DIR, template);
  if (!fs.existsSync(tplPath)) return res.status(404).json({ error: 'template not found' });
  const content = fs.readFileSync(tplPath, 'utf8');
  const filename = `${Date.now()}-${name.replace(/[^a-z0-9_-]/gi, '_')}.js`;
  const outPath = path.join(OUT_DIR, filename);
  // non-destructive: write into tools/generated
  fs.writeFileSync(outPath, content, 'utf8');
  metrics.generated++;
  res.json({ ok: true, path: outPath, name: filename });
});

app.get('/generated', (req, res) => {
  const files = fs.readdirSync(OUT_DIR).filter(Boolean);
  res.json({ files });
});

app.get('/metrics', (req,res) => {
  res.json({ ok:true, ...metrics, uptimeMs: Date.now()-metrics.startedAt });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`generator server listening on ${PORT} (0.0.0.0)`);
  console.log(`templates dir: ${TEMPLATES_DIR}`);
  console.log(`output dir: ${OUT_DIR}`);
});
