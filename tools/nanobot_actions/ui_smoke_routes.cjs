#!/usr/bin/env node
// tools/nanobot_actions/ui_smoke_routes.cjs
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')

const OUT = path.resolve(__dirname, '..', 'observe_artifacts')
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true })

const DEFAULT_ROUTES = ['/', '/training-gym', '/generators', '/referrals', '/this-route-should-404']

function getRoutes() {
  const env = process.env.ROUTES
  if (!env) return DEFAULT_ROUTES
  try { return JSON.parse(env) } catch {}
  return env.split(',').map(s => s.trim()).filter(Boolean)
}

async function run() {
  const target = process.env.TARGET || 'http://localhost:8080'
  const routes = getRoutes()
  const headful = !!process.env.HEADFUL
  const browser = await chromium.launch({ headless: !headful, devtools: !!process.env.DEVTOOLS })
  const context = await browser.newContext()
  const page = await context.newPage()
  const trace = { target, ts: Date.now(), routes, runs: [], console: [], requestfailed: [] }
  page.on('requestfailed', req => { try { trace.requestfailed.push({ url: req.url(), failure: req.failure() && req.failure().errorText }) } catch {} })
  page.on('console', m => trace.console.push({ type: m.type(), text: m.text() }))
  for (const r of routes) {
    const url = target.replace(/\/$/, '') + r
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 })
      await page.waitForTimeout(200)
      await page.screenshot({ path: path.join(OUT, `ui_smoke_${Date.now()}_${r.replace(/\W+/g,'_')}.png`) })
      trace.runs.push({ url, status: 'ok' })
    } catch (e) {
      trace.runs.push({ url, status: 'error', error: String(e.message) })
    }
  }
  await browser.close()
  const outFile = path.join(OUT, `ui_smoke_routes_${Date.now()}.json`)
  fs.writeFileSync(outFile, JSON.stringify(trace, null, 2))
  console.log('[ui_smoke_routes] wrote', outFile)
}

run().catch(e => { console.error(e); process.exit(1) })
