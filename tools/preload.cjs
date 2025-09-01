// tools/preload.cjs
// Preload to instrument path-to-regexp.parse before any require runs in the app.
try {
  const ptre = require('path-to-regexp')
  if (ptre && typeof ptre.parse === 'function') {
    const orig = ptre.parse
    ptre.parse = function (str, options) {
      try {
        console.error('PRELOAD DIAG path-to-regexp.parse input ->', String(str))
        // Print immediate JS stack to identify the caller
        const stack = new Error('stack').stack
        console.error('PRELOAD DIAG caller stack:\n', stack)
      } catch (_) {}
      return orig.call(this, str, options)
    }
  }
} catch (e) {
  // If we can't require path-to-regexp here, log and continue.
  try { console.error('PRELOAD DIAG: could not require path-to-regexp:', e && e.message) } catch (_) {}
}
