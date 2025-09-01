// tools/req_sequence.cjs
const modules = ['express','compression','serve-static','path-to-regexp','@remix-run/router','react-router','react-router-dom']
for (const m of modules) {
  try {
    require(m)
    console.log('required', m)
  } catch (e) {
    console.error('require failed for', m, e && e.stack)
    process.exit(1)
  }
}
console.log('all required OK')
