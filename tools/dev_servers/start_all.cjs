#!/usr/bin/env node
// tools/dev_servers/start_all.cjs
// Start static (8080), ML (9876), Generator (9880), Webhook (9980) and wait for ports
const { spawn } = require('child_process')
const net = require('net')
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname)
const OUT = path.resolve(__dirname, 'dev_pids.json')

function waitPort(port, host='127.0.0.1', timeoutMs=15000) {
  return new Promise((resolve, reject) => {
    const start = Date.now()
    function tryOnce() {
      const s = net.createConnection({ port, host }, () => { s.destroy(); resolve(true) })
      s.on('error', () => { s.destroy(); if (Date.now() - start > timeoutMs) return reject(new Error('timeout')); setTimeout(tryOnce, 250) })
    }
    tryOnce()
  })
}

function launch(cmd, args, env) {
  const cwd = path.resolve(ROOT, '..')
  const p = spawn(process.execPath, [cmd, ...args], { cwd, env: { ...process.env, ...env }, stdio: ['ignore','pipe','pipe'] })
  const logsDir = path.resolve(ROOT, 'logs')
  if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true })
  const base = path.basename(cmd, '.cjs')
  const ts = Date.now()
  const outFile = path.join(logsDir, `${base}.${ts}.stdout.log`)
  const errFile = path.join(logsDir, `${base}.${ts}.stderr.log`)
  const outStream = fs.createWriteStream(outFile)
  const errStream = fs.createWriteStream(errFile)
  p.stdout.on('data', d => { process.stdout.write(d); outStream.write(d) })
  p.stderr.on('data', d => { process.stderr.write(d); errStream.write(d) })
  p.on('close', () => { outStream.end(); errStream.end() })
  return p
}

async function run() {
  const specs = [
    { name: 'static', port: 8080, cmd: 'dev_servers/static_dist_server.cjs' },
    { name: 'ml', port: 9876, cmd: 'dev_servers/ml_server.cjs' },
    { name: 'generator', port: 9880, cmd: 'dev_servers/generator_server.cjs' },
    { name: 'webhook', port: 9980, cmd: 'dev_servers/webhook_server.cjs' }
  ]
  const procs = []
  for (const s of specs) {
    const up = await waitPort(s.port).then(() => true).catch(() => false)
    if (up) {
      console.log(`[start_all] ${s.name} already running on ${s.port}`)
      procs.push({ name: s.name, port: s.port, proc: null })
      continue
    }
    const proc = launch(s.cmd, [], {})
    await waitPort(s.port)
    console.log(`[start_all] ${s.name} ready on ${s.port} (pid ${proc.pid})`)
    procs.push({ name: s.name, port: s.port, proc })
  }

  const pids = procs.filter(p=>p.proc).map(p => ({ name: p.name, port: p.port, pid: p.proc.pid }))
  fs.writeFileSync(OUT, JSON.stringify({ startedAt: Date.now(), pids }, null, 2))
  console.log('[start_all] wrote', OUT)
}

run().catch(e => { console.error('[start_all] error', e); process.exit(1) })
