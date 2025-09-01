#!/usr/bin/env node
const { spawnSync } = require('child_process')
const { prefs } = require('./codex_prefs.cjs')

if (prefs.skipValidationsByDefault) {
  console.log('[codex] Fast Mode: skipping Playwright tests')
  process.exit(0)
}

const args = ['playwright', 'test', '--config=playwright.config.ts']
const result = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', args, { stdio: 'inherit' })
process.exit(result.status ?? 0)

