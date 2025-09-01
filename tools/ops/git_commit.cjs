#!/usr/bin/env node
// tools/ops/git_commit.cjs
// Stage and commit changes; write commit artifact
const { spawnSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..', '..')
const OUTDIR = path.resolve(__dirname, '..', 'ops_artifacts')
if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true })

function sh(args, cwd = ROOT) {
  const r = spawnSync(process.platform === 'win32' ? 'git.exe' : 'git', args, { cwd, encoding: 'utf8' })
  return { status: r.status || 0, stdout: r.stdout || '', stderr: r.stderr || '' }
}

function changedFiles() {
  const r = sh(['status', '--porcelain'])
  if (r.status !== 0) return []
  return r.stdout.split(/\r?\n/).filter(Boolean).map(line => line.trim().split(/\s+/).pop())
}

function run() {
  const ensure = spawnSync(process.execPath, [path.resolve(__dirname, 'ensure_git.cjs')], { encoding: 'utf8', stdio: 'inherit' })
  const before = changedFiles()
  if (!before.length) {
    console.log('[git_commit] no changes to commit')
  } else {
    sh(['add', '-A'])
    const msg = process.env.COMMIT_MSG || `chore(nanobot): apply patches and artifacts\n\nFiles:\n${before.map(f=>`- ${f}`).join('\n')}`
    const c = sh(['commit', '-m', msg])
    if (c.status !== 0) console.error('[git_commit] commit failed', c.stderr.trim())
  }
  const head = sh(['rev-parse', 'HEAD']).stdout.trim()
  const branch = sh(['rev-parse', '--abbrev-ref', 'HEAD']).stdout.trim()

  const artifact = { generated: Date.now(), branch, head, files: changedFiles() }
  const out = path.join(OUTDIR, `commit_${Date.now()}.json`)
  fs.writeFileSync(out, JSON.stringify(artifact, null, 2))
  console.log('[git_commit] wrote', out)
}

run()

