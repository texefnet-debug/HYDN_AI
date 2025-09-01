#!/usr/bin/env node
// tools/maintenance/fix_shebangs.cjs
// Normalize .cjs tool scripts: remove UTF-8 BOM, force LF, ensure shebang at first byte
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')

function walk(dir, acc=[]) {
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e)
    const s = fs.statSync(p)
    if (s.isDirectory()) walk(p, acc)
    else acc.push(p)
  }
  return acc
}

function fixFile(p) {
  const isCjs = p.endsWith('.cjs')
  if (!isCjs) return null
  let buf = fs.readFileSync(p)
  let changed = false
  // Strip UTF-8 BOM
  if (buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) {
    buf = buf.slice(3)
    changed = true
  }
  let txt = buf.toString('utf8')
  // Normalize CRLF -> LF
  if (txt.includes('\r\n')) { txt = txt.replace(/\r\n/g, '\n'); changed = true }
  // Ensure shebang at first line for executables under tools/* subfolders
  const needsShebang = p.includes(path.sep + 'reliability' + path.sep) || p.includes(path.sep + 'nanobot_actions' + path.sep) || p.includes(path.sep + 'dev_servers' + path.sep) || path.basename(p).includes('server')
  const hasShebang = txt.startsWith('#!')
  if (needsShebang && !hasShebang) {
    txt = `#!/usr/bin/env node\n` + txt
    changed = true
  }
  if (changed) fs.writeFileSync(p, txt, 'utf8')
  return { path: p, changed }
}

function run() {
  const files = walk(ROOT, [])
  const results = []
  for (const f of files) {
    const r = fixFile(f)
    if (r) results.push(r)
  }
  console.log('[fix_shebangs] normalized', results.filter(r=>r.changed).length, 'files')
}

run()

