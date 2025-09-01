#!/usr/bin/env node
// tools/nanobot_actions/god_stack.cjs
// One-file orchestrator: maintenance → servers → diagnostics → suites → reports → gate
const { spawnSync } = require('child_process')
const path = require('path')

const TOOLS = path.resolve(__dirname, '..')

function runNode(relPath, args = [], opts = {}) {
  const full = path.resolve(TOOLS, relPath)
  const r = spawnSync(process.execPath, [full, ...args], {
    cwd: TOOLS,
    stdio: 'inherit',
    env: { ...process.env, ...(opts.env || {}) }
  })
  return r.status || 0
}

function runEngine(action) {
  return spawnSync(process.execPath, [path.resolve(TOOLS, 'nanobot_engine.cjs'), 'run', action], {
    cwd: TOOLS,
    stdio: 'inherit',
    env: process.env
  }).status || 0
}

function step(name, fn) {
  const t0 = Date.now()
  console.log(`\n[god_stack] ▶ ${name}`)
  const code = fn()
  const ms = Date.now() - t0
  const tag = code === 0 ? 'OK' : 'FAIL'
  console.log(`[god_stack] ◀ ${name} → ${tag} (${ms}ms)\n`)
  return code
}

function parseArgs(argv) {
  const args = new Set(argv.slice(2))
  const flags = {
    // toggles
    servers: !args.has('--no-servers'),
    diagnostics: !args.has('--no-diagnostics'),
    suites: !args.has('--no-suites'),
    smoke: !args.has('--no-smoke'),
    smokeRoutes: !args.has('--no-smoke-routes'),
    health: !args.has('--no-health'),
    build: args.has('--build'),
    knowledge: !args.has('--no-knowledge'),
    unify: !args.has('--no-unify'),
    summarize: !args.has('--no-summarize'),
    gate: args.has('--gate'),
    watch: args.has('--watch'),
    commit: args.has('--commit'),
    pr: args.has('--pr'),
    // phases
    all: args.size === 0 || args.has('all'),
  }
  return flags
}

function main() {
  const f = parseArgs(process.argv)

  // Maintenance first
  step('maintenance.fix_shebangs', () => runNode('maintenance/fix_shebangs.cjs'))

  // Start servers (optional)
  if (f.servers || f.all) {
    step('servers.start_all', () => runNode('dev_servers/start_all.cjs'))
  }

  // Optional build (enables vendor compare)
  if (f.build) {
    step('build', () => spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run','build'], { stdio: 'inherit', cwd: path.resolve(TOOLS, '..') }).status || 0)
  }

  // Diagnostics (optional)
  if (f.diagnostics || f.all) {
    step('diagnostics.env_guard', () => runNode('diagnostics/env_guard.cjs'))
    step('diagnostics.cors_probe', () => runNode('diagnostics/cors_probe.cjs'))
    step('diagnostics.compare_vendor_served', () => runNode('diagnostics/compare_vendor_served.cjs'))
  }

  // UI Smoke (optional)
  if (f.smoke || f.all) {
    step('ui.smoke', () => runNode('nanobot_actions/ui_smoke.cjs'))
  }
  if (f.smokeRoutes || f.all) {
    step('ui.smoke_routes', () => runNode('nanobot_actions/ui_smoke_routes.cjs'))
  }

  // Suites (optional)
  if (f.suites || f.all) {
    // Optional quick fix (dry-run unless NANOBOT_ALLOW_FIX=1)
    step('fix.quick', () => runNode('nanobot_actions/fix_quick_wrapper.cjs'))
    step('observe.trace.run', () => runEngine('observe.trace.run'))
    step('quality.intent.lint', () => runEngine('quality.intent.lint'))
    step('quality.contract.fuzz', () => runEngine('quality.contract.fuzz'))
    step('reliability.canary.assess', () => runEngine('reliability.canary.assess'))
    step('reliability.drift.scan', () => runEngine('reliability.drift.scan'))
    step('reliability.chaos.run', () => runEngine('reliability.chaos.run'))
  }

  // Knowledge (optional)
  if (f.knowledge || f.all) {
    step('knowledge.recipe.evolver', () => runEngine('knowledge.recipe.evolver'))
    step('knowledge.dna.autocomplete', () => runEngine('knowledge.dna.autocomplete'))
  }

  // Unify and summarize
  if (f.unify || f.all) {
    if (f.health || f.all) {
      // set medium compaction for health runs to reduce exported noise
      step('health.api_check', () => runNode('health/api_check.cjs', [], { env: { COMPACT_LEVEL: 'medium' } }))
      step('health.all', () => runNode('health_all.cjs', [], { env: { COMPACT_LEVEL: 'medium' } }))
      step('health.ui_summarize', () => runNode('health/ui_summarize.cjs', [], { env: { COMPACT_LEVEL: 'medium' } }))
    }
    step('report.unify', () => runNode('report_unifier.cjs'))
  }
  if (f.summarize || f.all) {
    step('report.summarize', () => runNode('report_summarize.cjs'))
  }

  // Gate (optional explicit)
  if (f.gate) {
    step('report.gate', () => runNode('report_gate.cjs'))
  }

  // Ports watch (opt-in)
  if (f.watch) {
    step('ops.ports_watch', () => runNode('ops/ports_watch.cjs', [], { env: { AUTO_RESTART: '1' } }))
  }

  // Commit & PR artifacts (opt-in)
  if (f.commit || f.pr) {
    step('ops.commit_and_pr', () => runNode('nanobot_actions/commit_and_pr.cjs'))
  }

  console.log('[god_stack] done')
}

main()
