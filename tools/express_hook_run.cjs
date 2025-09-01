// tools/express_hook_run.cjs
// Require express, monkey-patch route registration to log path strings before server startup
try {
  const express = require('express')
  const origGet = express.application.get
  const origUse = express.application.use

  function dumpCaller() {
    const e = new Error('stack')
    return e.stack
  }

  express.application.get = function (path /*, ...handlers */) {
    try { console.error('INSTRUMENT: app.get called with path=', String(path)); console.error(dumpCaller()) } catch (e) {}
    return origGet.apply(this, arguments)
  }
  express.application.use = function (path /*, ...handlers */) {
    try { console.error('INSTRUMENT: app.use called with arg0=', String(path)); console.error(dumpCaller()) } catch (e) {}
    return origUse.apply(this, arguments)
  }

  console.error('INSTRUMENT: express patched, now requiring server.cjs')
  require('../server.cjs')
} catch (err) {
  console.error('INSTRUMENT runner failed:', err && err.stack ? err.stack : err)
  process.exit(1)
}
