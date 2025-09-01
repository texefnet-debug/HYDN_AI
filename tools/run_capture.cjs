const { spawn } = require('child_process')
const http = require('http')
const path = require('path')

const serverScript = path.join(__dirname, 'simple_static_server.cjs')
const checkScript = path.join(__dirname, 'headless_check.cjs')

console.log('starting simple_static_server...')
const server = spawn(process.execPath, [serverScript], { stdio: ['ignore', 'pipe', 'pipe'] })
server.stdout.on('data', d => process.stdout.write('[server] ' + d))
server.stderr.on('data', d => process.stderr.write('[server-err] ' + d))

function pingOnce(url) {
  return new Promise((res) => {
    const req = http.request(url, r => { res(true); r.on('data', ()=>{}); r.on('end', ()=>{}) })
    req.on('error', ()=>res(false))
    req.end()
  })
}

async function waitForServer(url, timeout = 10000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
  const ok = await pingOnce(url)
    if (ok) return true
  await new Promise(r => setTimeout(r, 300))
  }
  return false
}

(async ()=>{
  const url = 'http://127.0.0.1:8080/'
  const ready = await waitForServer(url, 10000)
  if (!ready) {
    console.error('server did not start in time')
    server.kill()
    process.exit(2)
  }
  console.log('server ready, running headless_check...')
  const check = spawn(process.execPath, [checkScript], { stdio: 'inherit' })
  check.on('exit', code => {
    console.log('headless_check exit', code)
    server.kill()
    process.exit(code)
  })
})()
