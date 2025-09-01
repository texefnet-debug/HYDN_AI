#!/usr/bin/env node
// tools/god/god_cli.cjs
const path = require('path')
const god = require('../../services/god_of_code.cjs')

async function main() {
  const [cmd, name, ...rest] = process.argv.slice(2)
  if (!cmd || cmd === 'help') {
    console.log('god_cli usage:')
    console.log('  list                 # list available skills')
    console.log('  run <skill> [json]   # run skill with optional JSON params')
    process.exit(0)
  }
  if (cmd === 'list') {
    console.log(god.listSkills().join('\n'))
    return
  }
  if (cmd === 'run') {
    if (!name) throw new Error('missing skill name')
    let params = {}
    if (rest[0]) { try { params = JSON.parse(rest[0]) } catch { /* ignore */ } }
    const res = await god.runSkill(name, params)
    console.log(JSON.stringify(res, null, 2))
    return
  }
  throw new Error('unknown command: ' + cmd)
}

main().catch(e => { console.error(e && e.message || e); process.exit(1) })

