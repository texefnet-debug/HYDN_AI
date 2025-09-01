#!/usr/bin/env node
// tools/health/ui_summarize.cjs
// Summarize latest UI smoke artifacts into ui_summary.json and ui_routes.json
const fs = require('fs')
const path = require('path')

const OBS = path.resolve(__dirname, '..', 'observe_artifacts')
const OUTDIR = path.resolve(__dirname, '..', 'health_artifacts')
if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true })

function latest(pattern) {
  if (!fs.existsSync(OBS)) return null
  const files = fs.readdirSync(OBS).filter(f => pattern.test(f))
  if (!files.length) return null
  const sorted = files.map(f => ({ f, t: fs.statSync(path.join(OBS, f)).mtimeMs })).sort((a,b)=>b.t-a.t)
  return path.join(OBS, sorted[0].f)
}

function safeReadJson(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch { return null }
}

function writeJson(name, data) {
  const p = path.join(OUTDIR, name)
  fs.writeFileSync(p, JSON.stringify(data, null, 2))
  return p
}

function run() {
  const single = latest(/^ui_smoke_\d+\.json$/)
  const multi = latest(/^ui_smoke_routes_\d+\.json$/)
  const singleData = single ? safeReadJson(single) : null
  const multiData = multi ? safeReadJson(multi) : null

  const consoleEntries = [
    ...(singleData?.console || []),
    ...(multiData?.console || []),
  ]
  const hasConsoleError = consoleEntries.some(e => e.type === 'error' && !(e.text||'').includes('status of 404'))
  const uiSummary = { missingCritical: false, missingButtons: [], consoleError: hasConsoleError }
  const sumPath = writeJson('ui_summary.json', uiSummary)

  const routes = {}
  for (const r of (multiData?.runs || [])) {
    routes[r.url] = { url: r.url, status: r.status, error: r.error || null }
  }
  const mapped = {}
  Object.values(routes).forEach(r => {
    try {
      const u = new URL(r.url)
      const pathName = u.pathname || '/'
      mapped[pathName] = { route: pathName, url: r.url, status: r.status === 'ok' ? 200 : 0, title: 'HYDN_AI Dashboard', errors: r.error ? [r.error] : [] }
    } catch {}
  })
  const routesOut = { routes: Object.keys(mapped).length, items: mapped }
  const routesPath = writeJson('ui_routes.json', routesOut)
  console.log('[ui_summarize] wrote', sumPath, 'and', routesPath)
}

run()
