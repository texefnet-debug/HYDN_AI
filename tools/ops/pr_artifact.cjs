#!/usr/bin/env node
// tools/ops/pr_artifact.cjs
// Create a PR descriptor artifact from the last commit (no network)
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

function run() {
  const head = sh(['rev-parse', 'HEAD']).stdout.trim()
  const branch = sh(['rev-parse', '--abbrev-ref', 'HEAD']).stdout.trim()
  const subject = process.env.PR_TITLE || sh(['log', '-1', '--pretty=%s']).stdout.trim()
  const body = sh(['log', '-1', '--pretty=%b']).stdout.trim()
  const diff = sh(['diff', '--name-status', 'HEAD~1..HEAD']).stdout.trim().split(/\r?\n/).filter(Boolean)
  const files = diff.map(l => {
    const [status, file] = l.split(/\s+/)
    return { status, file }
  })
  const pr = {
    generated: Date.now(),
    branch,
    head,
    title: subject || 'nanobot: apply patches',
    body: body || 'Automated changes prepared by Nano.',
    changes: files
  }
  const out = path.join(OUTDIR, `pr_${Date.now()}.json`)
  fs.writeFileSync(out, JSON.stringify(pr, null, 2))
  console.log('[pr_artifact] wrote', out)
}

run()

