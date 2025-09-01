// Minimal canonical CommonJS preview server.
// Sanitize DEBUG-like environment variables early to avoid module init failures
// (e.g., path-to-regexp throwing when fed a URL-like DEBUG value).
for (const k of Object.keys(process.env)) {
  try {
    if (k === 'DEBUG' || k === 'DEBUG_URL' || k.startsWith('DEBUG_')) {
      delete process.env[k]
    }
  } catch (_) {}
}

// Diagnostic: capture process exit reasons and unhandled rejections so we can
// see what is terminating the server after listen() completes.
try {
  process.on('beforeExit', (code) => {
    try { console.error('DIAG: process beforeExit code=', code, 'uptime=', process.uptime()) } catch (_) {}
  })
  process.on('exit', (code) => {
    try { console.error('DIAG: process exit code=', code, 'uptime=', process.uptime()) } catch (_) {}
  })
  process.on('unhandledRejection', (reason, p) => {
    try { console.error('DIAG: unhandledRejection:', reason, p) } catch (_) {}
  })
  process.on('uncaughtException', (err) => {
    try { console.error('DIAG: uncaughtException:', err && err.stack ? err.stack : String(err)) } catch (_) {}
    // rethrow to preserve behavior
    throw err
  })
  // Wrap process.exit to capture stack traces when someone calls it.
  const origExit = process.exit.bind(process)
  process.exit = function patchedExit(code) {
    try {
      const e = new Error('process.exit called')
      console.error('DIAG: process.exit called with code=', code)
      console.error(e.stack)
    } catch (_) {}
    return origExit(code)
  }
} catch (_) {}

let express
const path = require('path')
// Diagnostic: attempt to instrument path-to-regexp to log parse inputs during module init.
try {
  const ptre = require('path-to-regexp')
  if (ptre && typeof ptre.parse === 'function') {
    const origParse = ptre.parse
    ptre.parse = function (str, options) {
      try { console.error('DIAG: path-to-regexp.parse input ->', String(str)) } catch (_) {}
      return origParse.call(this, str, options)
    }
  }
} catch (e) {
  // ignore if require fails or module doesn't expose parse
}
try {
  express = require('express')
} catch (err) {
  // Diagnostic when a require-time error happens (e.g., path-to-regexp thrown)
  console.error('ERROR: require("express") failed during startup')
  console.error('Error stack:')
  console.error(err && err.stack ? err.stack : String(err))
  console.error('\n--- Snapshot of DEBUG-like and URL-like env vars ---')
  Object.keys(process.env).forEach(k => {
    try {
      const v = process.env[k]
      if (typeof v === 'string' && (/https?:\/\//i.test(v) || /DEBUG/i.test(k) || String(v).includes('git.new'))) {
        console.error(k + ': ' + v)
      }
    } catch (_) {}
  })
  console.error('\n--- process.execPath and argv ---')
  console.error('execPath:', process.execPath)
  console.error('argv:', process.argv.join(' '))
  // Re-throw to let the process exit with failure after diagnostics
  throw err
}

const app = express()

// --- INSTRUMENTATION: capture last registered path for diagnostics ---
const origUse = app.use.bind(app)
const origGet = app.get.bind(app)
let lastPath = null

function stringifyPath(p) {
  if (typeof p === 'string') return p
  try { return JSON.stringify(p) } catch { return String(p) }
}

app.use = function patchedUse(...args) {
  if (args.length && typeof args[0] !== 'function') {
    lastPath = stringifyPath(args[0])
  }
  return origUse(...args)
}

app.get = function patchedGet(path /*, ...rest */) {
  lastPath = stringifyPath(path)
  return origGet(path, ...Array.prototype.slice.call(arguments, 1))
}

process.on('uncaughtException', (err) => {
  try {
    console.error('UNCUGHT:', err && err.message, 'lastPath=', lastPath)
    console.error(err && err.stack)
  } catch (_) {}
  process.exit(1)
})
// --- end instrumentation ---
const port = process.env.PORT || 8080
const distDir = path.join(__dirname, 'dist')

app.use(express.static(distDir))
// SPA fallback: use a raw middleware that avoids Express path string parsing
// which can exercise path-to-regexp. This uses a RegExp check and a direct
// sendFile to avoid feeding URL-like values into the router parser.
app.use(function spaFallback(req, res, next) {
  try {
    // only handle GET requests that are not for assets
    if (req.method !== 'GET') return next()
    const url = req.url || ''
    // Skip obvious asset requests (contain a dot after last '/'), let static serve
    const lastSeg = url.split('/').pop() || ''
    if (lastSeg.includes('.')) return next()
    const indexHtml = path.join(distDir, 'index.html')
    return res.sendFile(indexHtml)
  } catch (e) {
    return next(e)
  }
})

app.listen(port, () => console.log(`Preview server listening on http://localhost:${port}`))

