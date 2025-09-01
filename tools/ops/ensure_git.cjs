#!/usr/bin/env node
// tools/ops/ensure_git.cjs
// Initialize git repo and basic user config if missing, write artifact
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
  const artifact = { generated: Date.now(), root: ROOT, steps: [] }
  const ver = sh(['--version'])
  if (ver.status !== 0) {
    artifact.steps.push({ git: 'missing', error: ver.stderr.trim() })
  } else {
    artifact.steps.push({ git: ver.stdout.trim() })
  }
  const isRepo = fs.existsSync(path.join(ROOT, '.git'))
  if (!isRepo) {
    const init = sh(['init'])
    artifact.steps.push({ init: init.status === 0 ? 'ok' : init.stderr.trim() })
  }
  const name = process.env.GIT_USER_NAME || 'nanobot'
  const email = process.env.GIT_USER_EMAIL || 'nanobot@example.local'
  const cn = sh(['config', 'user.name', name])
  const ce = sh(['config', 'user.email', email])
  artifact.steps.push({ config: { name, email, status: Math.max(cn.status, ce.status) === 0 ? 'ok' : 'fail' } })
  const out = path.join(OUTDIR, `ensure_git_${Date.now()}.json`)
  fs.writeFileSync(out, JSON.stringify(artifact, null, 2))
  console.log('[ensure_git] wrote', out)
}

run()

