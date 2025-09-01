#!/usr/bin/env node
// tools/report_changes.cjs
// Produce a concise list of proposed/applied changes from artifacts and code markers
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const TOOLS = path.resolve(__dirname)
const ACTION_DIR = path.join(TOOLS, 'action_artifacts')
const HEALTH_DIR = path.join(TOOLS, 'health_artifacts')
const OBS_DIR = path.join(TOOLS, 'observe_artifacts')
const ML_DIR = path.join(TOOLS, 'ml_artifacts')

function list(dir, filter=()=>true) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter(filter).map(f => path.join(dir, f))
}

function readJsonSafe(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch { return null }
}

function globBak(root) {
  const results = []
  function walk(d){
    for (const e of fs.readdirSync(d)){
      const p = path.join(d, e)
      const s = fs.statSync(p)
      if (s.isDirectory()) walk(p)
      else if (/\.bak\./.test(e)) results.push(p)
    }
  }
  walk(root)
  return results
}

function godPatchFiles(root) {
  const files = []
  function walk(d){
    for (const e of fs.readdirSync(d)){
      const p = path.join(d, e)
      const s = fs.statSync(p)
      if (s.isDirectory()) walk(p)
      else if (/god_patch_.*\.diff$/.test(e)) files.push(p)
    }
  }
  walk(root)
  return files
}

function fileHasMarker(p, marker) {
  try { return fs.readFileSync(p, 'utf8').includes(marker) } catch { return false }
}

function discoverServers() {
  const found = []
  function walk(d){
    for (const e of fs.readdirSync(d)){
      const p = path.join(d, e)
      const s = fs.statSync(p)
      if (s.isDirectory()) walk(p)
      else if (e.endsWith('.cjs')) {
        const name = e.toLowerCase()
        if (/(ml|generator|webhook|static|server)_(server)?\.cjs/.test(name) || /server\.cjs$/.test(name)) {
          let txt = ''
          try { txt = fs.readFileSync(p, 'utf8') } catch {}
          const hasCors = /NANOBOT_CORS/.test(txt)
          const hasSpa = /SPA_FALLBACK_ADDED/.test(txt)
          found.push({ path: p, hasCors, hasSpa })
        }
      }
    }
  }
  walk(TOOLS)
  return found
}

function main(){
  const now = Date.now()
  const report = {
    generated: now,
    actions: [],
    quickFix: [],
    mlActions: [],
    proposals: [],
    backups: [],
    servers: discoverServers()
  }

  // Action artifacts
  for (const f of list(ACTION_DIR, n => n.endsWith('.json'))){
    const j = readJsonSafe(f); if(!j) continue
    const name = path.basename(f)
    report.actions.push({ name, summary: Object.keys(j) })
    if (/action_quick_fix/.test(name)) report.quickFix.push({ name, data: j })
    if (/action_ml_monster/.test(name)) report.mlActions.push({ name, data: j })
  }

  // ML alerts
  for (const f of list(ML_DIR, n => /alerts_.*\.json$/.test(n))) {
    const j = readJsonSafe(path.join(ML_DIR, f)); if (!j) continue
    report.mlActions.push({ name: path.basename(f), data: j })
  }

  // Proposals and backups
  report.proposals = godPatchFiles(ROOT)
  report.backups = globBak(ROOT)

  // Write JSON + Markdown
  if (!fs.existsSync(HEALTH_DIR)) fs.mkdirSync(HEALTH_DIR, { recursive: true })
  const outJson = path.join(HEALTH_DIR, 'changes_report.json')
  fs.writeFileSync(outJson, JSON.stringify(report, null, 2))

  const md = []
  md.push('# Changes Report')
  md.push('')
  md.push(`Generated: ${new Date(now).toISOString()}`)
  md.push('')
  md.push('## Server Markers (auto-discovered)')
  if (!report.servers.length) md.push('- None found under tools/**')
  for (const s of report.servers) {
    md.push(`- ${path.relative(ROOT, s.path)} — CORS:${s.hasCors?'yes':'no'} SPA:${s.hasSpa?'yes':'no'}`)
  }
  md.push('')
  md.push('## Quick Fix Runs')
  if (!report.quickFix.length) md.push('- None found')
  for (const q of report.quickFix) md.push(`- ${q.name}`)
  md.push('')
  md.push('## ML Actions / Alerts')
  if (!report.mlActions.length) md.push('- None found')
  for (const a of report.mlActions) md.push(`- ${a.name}`)
  md.push('')
  md.push('## Other Action Artifacts')
  const others = report.actions.filter(a => !/action_quick_fix|action_ml_monster/.test(a.name))
  if (!others.length) md.push('- None')
  for (const o of others) md.push(`- ${o.name}`)
  md.push('')
  md.push('## Proposed Diffs (tools/god_patch_*.diff)')
  if (!report.proposals.length) md.push('- None found')
  for (const p of report.proposals) md.push(`- ${path.relative(ROOT, p)}`)
  md.push('')
  md.push('## Backups (*.bak.*)')
  if (!report.backups.length) md.push('- None found')
  for (const b of report.backups) md.push(`- ${path.relative(ROOT, b)}`)

  const outMd = path.join(HEALTH_DIR, 'changes_report.md')
  fs.writeFileSync(outMd, md.join('\n'))
  console.log('[report_changes] wrote', outJson, 'and', outMd)
}

main()
