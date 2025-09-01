#!/usr/bin/env node
// Minimal local server used for quick-fix SPA fallback demonstration
const express = require('express');
const path = require('path');
const app = express();

app.get('/health', (req, res) => res.json({ ok: true, service: 'demo-server' }));

// static serve from repo root/dist if present
app.use('/assets', express.static(path.join(__dirname, '..', 'dist', 'assets')));

// placeholder index
app.get('/', (req, res) => res.send('<html><body><h1>demo server</h1></body></html>'));

if (require.main === module) {
  const PORT = process.env.PORT || 9000;
  app.listen(PORT, () => console.log('demo server listening on', PORT));
}

module.exports = app;


// /* SPA_FALLBACK_ADDED */
app.get('*', function(req,res){ if (!req.path.startsWith('/api') && !req.path.startsWith('/assets') && req.method==='GET') res.sendFile(path.join(__dirname,'..','dist','index.html')); else res.status(404).end(); });
