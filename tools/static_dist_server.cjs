#!/usr/bin/env node
// idempotent CORS helper for dev
function ensureCors(req,res,next){ try { const o=req.headers.origin||req.headers.host; if (o && (o.includes('localhost')||o.includes('127.0.0.1'))) res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS'); res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization'); if (req.method==='OPTIONS') return res.sendStatus(204); }catch(e){} finally{ next(); } }
app.use(ensureCors);

const express = require('express');
const path = require('path');
const serveStatic = require('serve-static');

const app = express();
const DIST = path.resolve(__dirname, '..', 'dist');
const PORT = process.env.PORT ? Number(process.env.PORT) : 8080;

// simple health
app.get('/_static_dist_health', (req, res) => res.json({ ok: true, pid: process.pid, startedAt: Date.now() }));

// serve dist with proper caching disabled for dev
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(serveStatic(DIST, { index: ['index.html'], extensions: ['html'] }));

// SPA fallback for client-side routing (idempotent)
app.get('*', (req,res,next) => {
  if (req.method !== 'GET') return next();
  if (req.path.startsWith('/api') || req.path.startsWith('/assets') || req.path.startsWith('/_static_dist_health')) return next();
  const index = path.join(DIST, 'index.html');
  if (require('fs').existsSync(index)) return res.sendFile(index);
  return next();
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`[static_dist_server] serving ${DIST} on http://127.0.0.1:${PORT}`);
});
