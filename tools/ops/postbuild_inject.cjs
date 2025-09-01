#!/usr/bin/env node
// tools/ops/postbuild_inject.cjs
// Copy any files under public/vendor/** into dist/assets/** after build
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..', '..')
const SRC = path.resolve(ROOT, 'public', 'vendor')
const DEST = path.resolve(ROOT, 'dist', 'assets')
// No legacy dashboard injection by default; this script only copies public/vendor/** -> dist/assets/**

function walk(dir, acc=[]) {
  if (!fs.existsSync(dir)) return acc
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e)
    const s = fs.statSync(p)
    if (s.isDirectory()) walk(p, acc)
    else acc.push(p)
  }
  return acc
}

function ensureDir(p) { if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }) }

function run() {
  if (!fs.existsSync(DEST)) { console.log('[postbuild_inject] skipping: dist/assets missing'); return }
  if (!fs.existsSync(SRC)) { console.log('[postbuild_inject] no public/vendor directory; nothing to copy'); return }
  const files = walk(SRC, [])
  for (const f of files) {
    const rel = path.relative(SRC, f)
    const out = path.join(DEST, rel)
    ensureDir(path.dirname(out))
    fs.copyFileSync(f, out)
    console.log('[postbuild_inject] copied', rel)
  }

  // legacy injection removed; keep script minimal and focused on vendor copy
}

run()

