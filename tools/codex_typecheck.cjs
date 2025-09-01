#!/usr/bin/env node
const { spawnSync } = require('child_process')
const { prefs } = require('./codex_prefs.cjs')

if (prefs.skipValidationsByDefault) {
  console.log('[codex] Fast Mode: skipping typecheck')
  process.exit(0)
}

const args = ['-p', 'tsconfig.app.json', '--noEmit']
const result = spawnSync('tsc', args, { stdio: 'inherit', shell: process.platform === 'win32' })
process.exit(result.status ?? 0)

