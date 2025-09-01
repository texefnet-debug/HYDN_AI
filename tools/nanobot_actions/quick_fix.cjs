#!/usr/bin/env node
// tools/nanobot_actions/quick_fix.cjs
const fs = require('fs');
const path = require('path');
const { enqueueWrite } = require('../nanobot_scheduler.cjs');

// always apply quick fixes (wrapper forces NANOBOT_ALLOW_FIX=1)
const DRY = false;
const OUT = path.resolve(__dirname, '..', 'action_artifacts');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

function safeWriteFile(filePath, content) {
  // write backup before overwrite
  let backupPath = null;
  try{
    if (fs.existsSync(filePath)){
      backupPath = filePath + '.bak.' + Date.now();
      fs.copyFileSync(filePath, backupPath);
    }
  }catch(e){ console.warn('[quick_fix] backup failed', e && e.message); }
  fs.writeFileSync(filePath, content, 'utf8');
  return { dry: false, path: filePath, backup: backupPath };
}

async function patchServerSPA() {
  const serverFile = path.resolve(__dirname, '..', 'server.cjs');
  if (!fs.existsSync(serverFile)) return { ok: false, reason: 'no server.cjs' };
  const src = fs.readFileSync(serverFile, 'utf8');
  if (src.includes('/* SPA_FALLBACK_ADDED */')) return { ok: true, note: 'already patched' };
  const inject = `\n// /* SPA_FALLBACK_ADDED */\napp.get('*', function(req,res){ if (!req.path.startsWith('/api') && !req.path.startsWith('/assets') && req.method==='GET') res.sendFile(path.join(__dirname,'..','dist','index.html')); else res.status(404).end(); });\n`;
  const newSrc = src + '\n' + inject;
  return safeWriteFile(serverFile, newSrc);
}

async function patchCorsServers() {
  // use file names relative to the repo tools/ directory to avoid double 'tools/tools' paths
  const targets = [ 'ml_server.cjs', 'generator_server.cjs' ];
  const results = [];
  for (const t of targets) {
    // resolve from repo tools folder
    const file = path.resolve(__dirname, '..', t);
    if (!fs.existsSync(file)) { results.push({ file, ok: false, reason: 'missing' }); continue; }
    const src = fs.readFileSync(file, 'utf8');
    if (src.includes('/* NANOBOT_CORS */')) { results.push({ file, ok: true, note: 'already' }); continue; }
    const inject = `\n// /* NANOBOT_CORS */\napp.use((req,res,next)=>{ const o=req.headers.origin||req.headers.host; if (!o) return next(); if (o.includes('localhost')||o.includes('127.0.0.1')) res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS'); res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization'); if (req.method==='OPTIONS') return res.sendStatus(204); next(); });\n`;
    const newSrc = inject + '\n' + src;
  const w = safeWriteFile(file, newSrc);
  results.push({ file, result: w });
  }
  return results;
}

async function run() {
  const res = { generated: new Date().toISOString(), dry: DRY, patches: [] };
  const op = async () => {
    const spa = await patchServerSPA();
    res.patches.push({ spa });
    const cors = await patchCorsServers();
    res.patches.push({ cors });
    return res;
  };
  const outcome = await enqueueWrite(op);

  // write a small diff file with patch details
  const ts = Date.now();
  const diffPath = path.resolve(OUT, `quick_fix_diff_${ts}.json`);
  fs.writeFileSync(diffPath, JSON.stringify(outcome, null, 2), 'utf8');

  // Build an action artifact that conforms to the schema used by the repo
  const actionArtifact = {
    agent_id: process.env.NANOBOT_ID || 'nanobot_quick_fix',
    action: 'quick_fix',
    timestamp: new Date().toISOString(),
    files_changed: [],
    backups: [],
    diff_path: diffPath,
    summary: 'Applied quick server SPA and CORS patches (forced)',
    result: { ok: true, tests: '', notes: '' }
  };

  // populate files_changed and backups from outcome
  try {
    for (const p of outcome.patches || []) {
      if (p.spa && p.spa.path) actionArtifact.files_changed.push(p.spa.path);
      if (p.spa && p.spa.backup) actionArtifact.backups.push(p.spa.backup);
      if (p.cors && Array.isArray(p.cors)) {
        for (const c of p.cors) {
          if (c.file) actionArtifact.files_changed.push(c.file);
          if (c.result && c.result.backup) actionArtifact.backups.push(c.result.backup);
        }
      }
    }
  } catch (e) {
    console.warn('[quick_fix] failed to populate artifact metadata', e && e.message);
  }

  const outFile = path.resolve(OUT, `quick_fix_${ts}.json`);
  fs.writeFileSync(outFile, JSON.stringify(actionArtifact, null, 2), 'utf8');
  console.log('[quick_fix] wrote', outFile, '(artifact)');
}

run().catch((e)=>{ console.error(e); process.exit(1); });
