#!/usr/bin/env node
// tools/diagnostics/env_guard.cjs
// Scan source for env usage; flag non-VITE vars in browser code, summarize usage
const fs = require('fs')
const path = require('path')

// Resolve project root relative to this file to avoid double 'tools/tools'
const ROOT = path.resolve(__dirname, '..', '..')
const SRC = path.resolve(ROOT, 'src')
const OUTDIR = path.resolve(__dirname, '..', 'diagnostics_artifacts')
if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true })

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

function analyzeFile(fp) {
  const txt = fs.readFileSync(fp, 'utf8')
  const res = { file: fp, importMeta: [], processEnv: [] }
  const reImportMeta = /import\.meta\.env\.([A-Za-z0-9_]+)/g
  const reProcessEnv = /process\.env\.([A-Za-z0-9_]+)/g
  let m
  while ((m = reImportMeta.exec(txt))) res.importMeta.push(m[1])
  while ((m = reProcessEnv.exec(txt))) res.processEnv.push(m[1])
  return res
}

function run() {
  const files = walk(SRC, [])
    .filter(f => /(\.tsx|\.ts|\.jsx|\.js)$/.test(f))
  const results = files.map(analyzeFile)
  const browserFiles = files.filter(f => f.includes(path.sep + 'src' + path.sep))
  const issues = []
  for (const r of results) {
    const isBrowser = r.file.endsWith('.tsx') || r.file.endsWith('.jsx') || r.file.includes(path.sep + 'components' + path.sep) || r.file.includes(path.sep + 'pages' + path.sep)
    if (isBrowser) {
      for (const v of r.processEnv) {
        if (!v.startsWith('VITE_')) issues.push({ file: r.file, var: v, reason: 'process.env in browser without VITE_*' })
      }
    }
  }
  const out = { generated: Date.now(), scanned: results.length, issues, samples: results.slice(0, 50) }
  const outPath = path.join(OUTDIR, `env_guard_${Date.now()}.json`)
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2))
  const bad = issues.length
  console.log(`[env_guard] scanned ${results.length} files, issues: ${bad}. Report: ${outPath}`)
  if (bad) process.exitCode = 2
}

run()
