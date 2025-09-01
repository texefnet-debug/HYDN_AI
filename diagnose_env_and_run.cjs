// Print potentially problematic env vars before requiring server
console.log('=== DIAGNOSTIC START ===')
Object.keys(process.env).forEach(k => {
  const v = process.env[k]
  if (typeof v === 'string' && (/https?:\/\//i.test(v) || /DEBUG/i.test(k) || String(v).includes('git.new'))) {
    console.log(k + ': ' + v)
  }
})
console.log('=== END DIAGNOSTIC ===\nStarting server...')
require('./server.cjs')
