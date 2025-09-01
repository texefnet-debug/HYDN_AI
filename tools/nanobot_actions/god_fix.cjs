#!/usr/bin/env node
// tools/nanobot_actions/god_fix.cjs
// One-touch fixer for dev servers, CORS, SPA fallback, and maintenance
const fs = require('fs')
const path = require('path')
const { enqueueWrite } = require('../nanobot_scheduler.cjs')

const OUT = path.resolve(__dirname, '..', 'action_artifacts')
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true })

function ensureFile(fromRel, toRel) {
  const src = path.resolve(__dirname, '..', fromRel)
  const dst = path.resolve(__dirname, '..', toRel)
  const content = fs.readFileSync(src, 'utf8')
  if (!fs.existsSync(dst)) {
    fs.writeFileSync(dst, content)
    return { created: true, path: dst }
  }
  return { created: false, path: dst }
}

async function run() {
  const result = { generated: Date.now(), steps: [] }
  const op = async () => {
    // 1) Ensure dev servers exist where Nano expects them
    const servers = []
    try {
      servers.push(ensureFile(path.join('dev_servers','static_dist_server.cjs'), path.join('dev_servers','static_dist_server.cjs')))
      servers.push(ensureFile(path.join('dev_servers','ml_server.cjs'), path.join('dev_servers','ml_server.cjs')))
      servers.push(ensureFile(path.join('dev_servers','generator_server.cjs'), path.join('dev_servers','generator_server.cjs')))
      servers.push(ensureFile(path.join('dev_servers','webhook_server.cjs'), path.join('dev_servers','webhook_server.cjs')))
    } catch (e) {
      result.steps.push({ ensureServers: { ok: false, error: String(e) } })
    }
    result.steps.push({ ensureServers: servers })

    // 2) Maintenance: normalize tool scripts (fix shebangs, BOM, CRLF)
    try {
      const fixer = path.resolve(__dirname, '..', 'maintenance', 'fix_shebangs.cjs')
      require(fixer)
      result.steps.push({ maintenance: { ok: true, script: 'maintenance/fix_shebangs.cjs' } })
    } catch (e) {
      result.steps.push({ maintenance: { ok: false, error: String(e) } })
    }

    // 3) Quick summary of what to run next (not executed here)
    result.next = [
      { name: 'static', cmd: 'node tools/dev_servers/static_dist_server.cjs', port: 8080 },
      { name: 'ml', cmd: 'node tools/dev_servers/ml_server.cjs', port: 9876 },
      { name: 'generator', cmd: 'node tools/dev_servers/generator_server.cjs', port: 9880 },
      { name: 'webhook', cmd: 'node tools/dev_servers/webhook_server.cjs', port: 9980 },
      { name: 'unify', cmd: 'node tools/report_unifier.cjs' }
    ]
    return result
  }

  const outcome = await enqueueWrite(op)
  const outFile = path.resolve(OUT, `god_fix_${Date.now()}.json`)
  fs.writeFileSync(outFile, JSON.stringify(outcome, null, 2))
  console.log('[god_fix] wrote', outFile)
}

run().catch(e => { console.error(e); process.exit(1) })

