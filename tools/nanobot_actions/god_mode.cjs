#!/usr/bin/env node
// tools/nanobot_actions/god_mode.cjs
// Thin wrapper to call God of Code CLI
const { spawnSync } = require('child_process')
const path = require('path')

function main(){
  const args = process.argv.slice(2)
  const r = spawnSync(process.execPath, [path.resolve(__dirname, '..', 'god', 'god_cli.cjs'), ...args], { stdio: 'inherit' })
  process.exit(r.status || 0)
}

main()

