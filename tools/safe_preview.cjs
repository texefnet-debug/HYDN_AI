#!/usr/bin/env node
// tools/safe_preview.cjs
// Spawn node with a minimal, sanitized environment to guarantee no
// parent-injected DEBUG-like envs reach the server process.
const { spawn } = require('child_process')
const path = require('path')

const repoRoot = path.resolve(__dirname, '..')
const serverPath = path.join(repoRoot, 'server.cjs')

if (!require('fs').existsSync(serverPath)) {
  console.error('tools/safe_preview.cjs: server.cjs not found at', serverPath)
  process.exit(1)
}

// Build minimal env: preserve PATH and PORT and NODE_ENV if set, otherwise default to production
const minimalEnv = {}
if (process.env.PATH) minimalEnv.PATH = process.env.PATH
minimalEnv.PORT = process.env.PORT || '8080'
minimalEnv.NODE_ENV = process.env.NODE_ENV || 'production'

// Allow explicit pass-through of certain legitimate URL envs if they are present
const allowlist = ['DATABASE_URL','SUPABASE_URL','STRIPE_SECRET_KEY','STRIPE_PRICE_PRO','STRIPE_PRICE_STARTER','SUCCESS_URL','CANCEL_URL']
for (const key of allowlist) {
  if (process.env[key]) minimalEnv[key] = process.env[key]
}

// Ensure we don't leak DEBUG-like env vars
for (const k of Object.keys(process.env)) {
  if (/^DEBUG(_|$)/i.test(k) || k === 'DEBUG_URL') {
    // skip
  }
}

console.log('tools/safe_preview.cjs: launching node with sanitized env (PORT=' + minimalEnv.PORT + ')')

const child = spawn(process.execPath, [serverPath], {
  env: minimalEnv,
  stdio: 'inherit'
})

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal)
  process.exit(typeof code === 'number' ? code : 1)
})
