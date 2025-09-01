#!/usr/bin/env node
// tools/dev_servers/stop_all.cjs
// Stop processes recorded in dev_pids.json
const fs = require('fs')
const path = require('path')

const FILE = path.resolve(__dirname, 'dev_pids.json')

function killPid(pid) {
  try {
    process.kill(pid)
    return { pid, ok: true }
  } catch (e) {
    return { pid, ok: false, error: String(e) }
  }
}

function run() {
  if (!fs.existsSync(FILE)) { console.log('[stop_all] no dev_pids.json'); return }
  const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  const results = data.pids.map(p => ({ name: p.name, port: p.port, ...killPid(p.pid) }))
  console.log(JSON.stringify({ stoppedAt: Date.now(), results }, null, 2))
}

run()

