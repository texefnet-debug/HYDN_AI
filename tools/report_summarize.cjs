#!/usr/bin/env node
// tools/report_summarize.cjs
// Summarize unified report into a concise console overview
const fs = require('fs')
const path = require('path')

const FILE = path.resolve(__dirname, 'health_artifacts', 'unified_report.json')

function run() {
  if (!fs.existsSync(FILE)) { console.log('[report_summarize] no unified_report.json'); process.exit(0) }
  const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  let api = 'n/a', ui = 'n/a', webhook = 'n/a'
  let uiFromChecks = null
  for (const it of data.items || []) {
    if (it.name === 'api.json') {
      const r = it.summary?.results || {}
      api = [r['ml-health']?.ok, r['ml-metrics']?.ok, r['generator-root']?.ok].every(Boolean) ? 'OK' : 'WARN'
      webhook = r['webhook-metrics']?.ok ? 'OK' : 'FAIL'
    }
    if (it.name === 'health_report.json') {
      const steps = it.summary?.steps || {}
      ui = (steps.ui?.status || 'n/a').toUpperCase()
    }
    if (/^health_report_\d+\.json$/.test(it.name)) {
      const checks = it.summary?.checks || []
      if (checks.length) {
        uiFromChecks = checks[0]?.ok ? 'OK' : 'FAIL'
      }
    }
  }
  if (uiFromChecks) ui = uiFromChecks
  console.log(`[summary] API:${api} UI:${ui} Webhook:${webhook}`)
}

run()
