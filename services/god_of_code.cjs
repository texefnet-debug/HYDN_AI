const fs = require('fs');
const path = require('path');
const golden = require('./golden_logs.cjs');

function proposePatch(filePath, patchText){
  const safe = path.basename(filePath).replace(/[^a-zA-Z0-9_.-]/g, '_')
  const out = path.resolve(process.cwd(), 'tools', `god_patch_${Date.now()}__${safe}.diff`);
  fs.writeFileSync(out, patchText, 'utf8');
  try{ if (golden && typeof golden.append === 'function') golden.append({ type: 'propose', file: filePath, patch: out }); }catch(e){}
  return out;
}

function applyPatch(filePath, newContent){
  const abs = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(abs)) throw new Error('target missing:'+abs);
  const backup = abs + `.bak.${Date.now()}`;
  fs.copyFileSync(abs, backup);
  fs.writeFileSync(abs, newContent, 'utf8');
  try{ if (golden && typeof golden.append === 'function') golden.append({ type: 'apply', file: filePath, backup, ts: Date.now() }); }catch(e){}
  return { file: abs, backup };
}

function createPreview(filePath, newContent){
  const previewDir = path.resolve(process.cwd(), 'tools', 'god_preview');
  if (!fs.existsSync(previewDir)) fs.mkdirSync(previewDir, { recursive: true });
  const out = path.join(previewDir, path.basename(filePath) + `.${Date.now()}.preview`);
  fs.writeFileSync(out, newContent, 'utf8');
  try{ if (golden && typeof golden.append === 'function') golden.append({ type: 'preview', file: filePath, preview: out, ts: Date.now() }); }catch(e){}
  return out;
}

// -------------- GOD MODE: higher-level refactor helpers --------------
function walk(dir, acc=[]) {
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e)
    const s = fs.statSync(p)
    if (s.isDirectory()) walk(p, acc)
    else acc.push(p)
  }
  return acc
}

function findFiles(patterns, root=process.cwd()) {
  const files = walk(root, []).filter(f => /\.(tsx?|jsx?|cjs|mjs|json|css|html)$/.test(f))
  const res = []
  for (const f of files) {
    const rel = path.relative(root, f)
    if (Array.isArray(patterns)) {
      if (patterns.some(rx => new RegExp(rx).test(rel))) res.push(rel)
    } else if (new RegExp(patterns).test(rel)) {
      res.push(rel)
    }
  }
  return res
}

function replaceInFile(filePath, replacements) {
  const abs = path.resolve(process.cwd(), filePath)
  if (!fs.existsSync(abs)) throw new Error('missing '+filePath)
  const before = fs.readFileSync(abs, 'utf8')
  let after = before
  for (const r of replacements) {
    const rx = r.regex instanceof RegExp ? r.regex : new RegExp(r.regex, r.flags || 'g')
    after = after.replace(rx, r.replace)
  }
  if (after === before) return { changed: false }
  const backup = abs + `.bak.${Date.now()}`
  fs.copyFileSync(abs, backup)
  fs.writeFileSync(abs, after, 'utf8')
  return { changed: true, backup }
}

function ensureTextInFile(filePath, marker, text, where='append') {
  const abs = path.resolve(process.cwd(), filePath)
  const prev = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : ''
  if (prev.includes(marker)) return { changed: false, note: 'already-present' }
  let next = prev
  if (where === 'prepend') next = text + '\n' + prev
  else next = prev + (prev.endsWith('\n') ? '' : '\n') + text + '\n'
  const dir = path.dirname(abs); if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  const backup = fs.existsSync(abs) ? (abs + `.bak.${Date.now()}`) : null
  if (backup) fs.copyFileSync(abs, backup)
  fs.writeFileSync(abs, next, 'utf8')
  return { changed: true, backup }
}

function bulkApply(ops) {
  const results = []
  for (const op of ops) {
    if (op.strategy === 'replace') results.push({ file: op.file, ...replaceInFile(op.file, op.replacements || []) })
    else if (op.strategy === 'ensure') results.push({ file: op.file, ...ensureTextInFile(op.file, op.marker || op.text, op.text, op.where || 'append') })
    else if (op.strategy === 'apply') results.push({ file: op.file, ...applyPatch(op.file, op.newContent) })
  }
  return results
}

// High-performance scraper helper: concurrent fetches with timeout and concurrency control
async function fastScrape(urls, opts = {}){
  const concurrency = parseInt(opts.concurrency || process.env.GOD_SCRAPE_CONCURRENCY || '8', 10) || 8;
  const timeout = parseInt(opts.timeout || process.env.GOD_SCRAPE_TIMEOUT || '10000', 10) || 10000;
  if (!Array.isArray(urls)) throw new Error('urls must be an array');
  // prefer global fetch (Node18+), fall back to node-fetch if available
  let fetcher = global.fetch || globalThis.fetch;
  if (!fetcher){
    try{ fetcher = require('node-fetch'); }catch(e){ /* will error below if still no fetch */ }
  }
  if (!fetcher) throw new Error('no fetch available; run on Node 18+ or install node-fetch');

  const queue = urls.slice();
  const results = [];

  async function worker(){
    while(queue.length){
      const url = queue.shift();
      const start = Date.now();
      try{
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const signal = controller ? controller.signal : undefined;
        const timer = controller ? setTimeout(()=>controller.abort(), timeout) : null;
        const res = await fetcher(url, { method: 'GET', signal });
        if (timer) clearTimeout(timer);
        let snippet = null;
        try{ const txt = await res.text(); snippet = txt ? txt.slice(0, 400) : null; }catch(e){}
        results.push({ url, status: res.status, ok: res.ok, time: Date.now()-start, snippet });
      }catch(e){
        results.push({ url, ok: false, error: String(e), time: Date.now()-start });
      }
    }
  }

  const workers = [];
  for (let i=0;i<Math.max(1, Math.min(concurrency, urls.length)); i++) workers.push(worker());
  await Promise.all(workers);
  return results;
}

function loadSkills(dir) {
  const root = path.resolve(process.cwd(), dir || 'tools/god/skills')
  if (!fs.existsSync(root)) return {}
  const skills = {}
  for (const f of fs.readdirSync(root)) {
    if (!/\.cjs$/.test(f)) continue
    const name = f.replace(/\.cjs$/, '')
    try { skills[name] = require(path.join(root, f)) } catch (e) { /* ignore */ }
  }
  return skills
}

function listSkills(dir) {
  const s = loadSkills(dir)
  return Object.keys(s)
}

async function runSkill(name, params, dir) {
  const skills = loadSkills(dir)
  const skill = skills[name]
  if (!skill || typeof skill.run !== 'function') throw new Error('skill not found: ' + name)
  const ctx = { fs, path, helpers: { findFiles, replaceInFile, ensureTextInFile, bulkApply, proposePatch, applyPatch, createPreview } }
  const res = await Promise.resolve(skill.run(params || {}, ctx))
  try { golden.append({ type: 'skill', name, params, result: res }) } catch {}
  return res
}

module.exports = { proposePatch, applyPatch, createPreview, findFiles, replaceInFile, ensureTextInFile, bulkApply, fastScrape, listSkills, runSkill };

// legacy helper
try{
  const dna = require('./dna.cjs').dna || {};
  module.exports.GodOfCode = Object.assign({}, dna, {
    name: 'God of Code',
    role: 'Creation + Expansion',
    generateCode: function(payload){ return Object.assign({}, dna, { pillar: 'GodOfCode', action: 'generateCode', payload: payload || {}, timestamp: Date.now() }); },
    reviewCode: function(payload){ return Object.assign({}, dna, { pillar: 'GodOfCode', action: 'reviewCode', payload: payload || {}, timestamp: Date.now() }); },
    findFiles,
    replaceInFile,
    ensureTextInFile,
    bulkApply,
    listSkills,
    runSkill
  });
}catch(e){}
