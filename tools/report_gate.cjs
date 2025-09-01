#!/usr/bin/env node
// tools/report_gate.cjs
// Exit non-zero if unified report indicates UI failure or console errors
const fs = require('fs')
const path = require('path')

const FILE = path.resolve(__dirname, 'health_artifacts', 'unified_report.json')

function run() {
  if (!fs.existsSync(FILE)) { console.error('[report_gate] unified_report.json not found'); process.exit(1) }
  const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  let uiFail = false
  let consoleErr = false
  let uiFromChecks = null
  for (const it of data.items || []) {
    if (it.name === 'health_report.json') {
      const steps = it.summary?.steps || {}
      if ((steps.ui?.status || '').toLowerCase() === 'fail') uiFail = true
    }
    if (/^health_report_\d+\.json$/.test(it.name)) {
      const checks = it.summary?.checks || []
      if (checks.length) uiFromChecks = !(checks[0]?.ok)
    }
    if (it.name === 'ui_summary.json') {
      const sum = it.summary || {}
      if (sum.consoleError) consoleErr = true
    }
  }
  if (uiFromChecks !== null) uiFail = uiFromChecks
  if (uiFail || consoleErr) {
    console.error('[report_gate] FAIL', { uiFail, consoleErr })
    process.exit(2)
  }
  console.log('[report_gate] OK')
}

run()
