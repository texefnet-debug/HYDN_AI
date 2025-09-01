#!/usr/bin/env node

// /* NANOBOT_CORS */
app.use((req,res,next)=>{ const o=req.headers.origin||req.headers.host; if (!o) return next(); if (o.includes('localhost')||o.includes('127.0.0.1')) res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS'); res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization'); if (req.method==='OPTIONS') return res.sendStatus(204); next(); });

#!/usr/bin/env node

const express = require('express');
const bodyParser = require('body-parser');
const { train, analyze } = require('../ml_service.cjs');

const app = express();
let metrics = { trainCalls: 0, analyzeCalls: 0, requests: 0, startedAt: Date.now() };
// Ensure CORS headers are set as early as possible
/* NANOBOT_CORS_ADDED */
app.use((req, res, next) => {
  // Idempotent CORS middleware: explicitly allow preview origins and optionally allow all via env for debugging
  try {
    const origin = req.headers.origin || '';
    const allowed = (process.env.ALLOW_ALL_CORS === '1') ? null : ['http://localhost:8080', 'http://127.0.0.1:8080', 'http://localhost:4173', 'http://127.0.0.1:4173'];
    if (process.env.ALLOW_ALL_CORS === '1') {
      res.setHeader('Access-Control-Allow-Origin', '*');
    } else if (origin && allowed && allowed.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
    // Always allow common methods/headers used by the UI
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    // Preflight shortcut
    if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  } catch (err) {
    // keep working even if headers fail to set
    console.warn('[ml_server] CORS middleware error', err && err.message);
  }
  metrics.requests++; next();
});
app.use(bodyParser.json());

// Basic health endpoint for readiness/liveness probes
app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'ml', status: 'healthy', time: Date.now() });
});

app.post('/ml/train', async (req, res) => {
  try {
    const r = await train(req.body || {});
    metrics.trainCalls++;
    res.json(r);
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.post('/ml/analyze', async (req, res) => {
  try {
    const r = await analyze(req.body || {});
    metrics.analyzeCalls++;
    res.json(r);
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

// human-friendly status page
app.get('/', (req, res) => {
  res.type('html').send(`
    <html><head><title>ML Server</title></head><body style="font-family:system-ui,Segoe UI,Roboto,Arial;padding:20px;background:#07121a;color:#e6eef8;">
      <h1>ML Server</h1>
      <p>Listening on port ${process.env.ML_PORT || 9876}</p>
      <ul>
        <li>POST /ml/train — start training (JSON)</li>
        <li>POST /ml/analyze — analyze data (JSON)</li>
      </ul>
      <p>Implementation backed by <code>ml_service.cjs</code></p>
    </body></html>
  `);
});

app.get('/metrics', (req,res) => {
  res.json({ ok:true, ...metrics, uptimeMs: Date.now()-metrics.startedAt });
});

if(require.main===module){
  const port = process.env.ML_PORT || 9876;
  app.listen(port, ()=>console.log('ml server listening on', port));
}

module.exports = app;
