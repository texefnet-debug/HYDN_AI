#!/usr/bin/env node
// tools/nanobot_actions/commit_and_pr.cjs
// Ensure git, commit changes, and generate a PR artifact
const { spawnSync } = require('child_process')
const path = require('path')

function runNode(rel) {
  return spawnSync(process.execPath, [path.resolve(__dirname, '..', rel)], { stdio: 'inherit' }).status || 0
}

function main() {
  // Safety guard: avoid making commits or PR artifacts unless explicitly allowed
  // Enable by setting ALLOW_NANOBOT_COMMIT=1 or NANOBOT_ALLOW_COMMIT=1 in the env
  const allow = process.env.ALLOW_NANOBOT_COMMIT === '1' || process.env.NANOBOT_ALLOW_COMMIT === '1'
  if (!allow) {
    console.log('[commit_and_pr] SKIPPED: automated commit/PR disabled. Set ALLOW_NANOBOT_COMMIT=1 to enable.')
    process.exit(0)
  }

  const a = runNode('ops/ensure_git.cjs')
  const b = runNode('ops/git_commit.cjs')
  const c = runNode('ops/pr_artifact.cjs')
  process.exit((a||b||c) ? 0 : 0)
}

main()

