#!/usr/bin/env node
// tools/nanobot_actions/phase_a_all.cjs
// Orchestrate: start servers, run suites, unify, summarize
const { spawnSync } = require('child_process')
const path = require('path')

function run(cmd, args, opts={}) {
  const r = spawnSync(process.execPath, [cmd, ...args], { stdio: 'inherit', cwd: path.resolve(__dirname, '..') })
  if (r.status !== 0) console.error(`[phase_a_all] step failed: ${cmd}`)
}

function runEngine(action) {
  const r = spawnSync(process.execPath, ['nanobot_engine.cjs', 'run', action], { stdio: 'inherit', cwd: path.resolve(__dirname, '..') })
  if (r.status !== 0) console.error(`[phase_a_all] action failed: ${action}`)
}

function main() {
  run('dev_servers/start_all.cjs', [])

  // Health baseline (if present, otherwise skip silently)
  try { run('health_all.cjs', []) } catch {}

  // Observe traces
  runEngine('observe.trace.run')

  // Quality
  runEngine('quality.intent.lint')
  runEngine('quality.contract.fuzz')

  // Reliability
  runEngine('reliability.canary.assess')
  runEngine('reliability.drift.scan')
  runEngine('reliability.chaos.run')

  // Knowledge
  runEngine('knowledge.recipe.evolver')
  runEngine('knowledge.dna.autocomplete')

  // Unify and summarize
  run('report_unifier.cjs', [])
  try { run('report_summarize.cjs', []) } catch {}

  // Leave servers running; use stop_all to stop
}

main()

