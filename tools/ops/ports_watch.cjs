#!/usr/bin/env node
// tools/ops/ports_watch.cjs
// Watch required ports; optionally auto-restart servers if down
const net = require('net')
const { spawnSync } = require('child_process')
const REQUIRED = [
  { name: 'static', port: 8080 },
  { name: 'ml', port: 9876 },
  { name: 'generator', port: 9880 },
  { name: 'webhook', port: 9980 }
]

function check(port, host='127.0.0.1') {
  return new Promise(resolve => {
    const s = net.createConnection({ port, host }, () => { s.destroy(); resolve(true) })
    s.on('error', () => { s.destroy(); resolve(false) })
  })
}

async function cycle() {
  const status = []
  for (const r of REQUIRED) status.push({ name: r.name, port: r.port, up: await check(r.port) })
  const anyDown = status.some(s => !s.up)
  console.log('[ports_watch]', status.map(s => `${s.name}:${s.port}=${s.up?'up':'down'}`).join(' '))
  if (anyDown && process.env.AUTO_RESTART) {
    console.log('[ports_watch] attempting restart via dev_servers/start_all.cjs')
    spawnSync(process.execPath, ['dev_servers/start_all.cjs'], { stdio: 'inherit', cwd: __dirname + '/..' })
  }
}

async function run() {
  const interval = Number(process.env.INTERVAL_MS || 5000)
  await cycle()
  setInterval(cycle, interval)
}

run().catch(e => { console.error(e); process.exit(1) })

