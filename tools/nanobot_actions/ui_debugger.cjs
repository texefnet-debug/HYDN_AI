#!/usr/bin/env node
// tools/nanobot_actions/ui_debugger.cjs
// Launch Chromium with optional devtools, capture a Playwright trace
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')

const OUT = path.resolve(__dirname, '..', 'observe_artifacts')
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true })

async function run() {
  const target = process.env.TARGET || 'http://localhost:8080'
  const headful = !!process.env.HEADFUL || !!process.env.DEVTOOLS
  const browser = await chromium.launch({ headless: !headful, devtools: !!process.env.DEVTOOLS, slowMo: Number(process.env.SLOWMO || 0) })
  const context = await browser.newContext()
  await context.tracing.start({ screenshots: true, snapshots: true })
  const page = await context.newPage()
  await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.waitForTimeout(Number(process.env.IDLE_MS || 1000))
  const tracePath = path.join(OUT, `ui_trace_${Date.now()}.zip`)
  await context.tracing.stop({ path: tracePath })
  await browser.close()
  console.log('[ui_debugger] trace saved to', tracePath)
}

run().catch(e => { console.error(e); process.exit(1) })

