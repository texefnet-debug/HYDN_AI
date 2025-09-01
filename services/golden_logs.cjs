const fs = require('fs')
const path = require('path')

const LOG = path.resolve(__dirname, '..', 'tools', 'golden_logs.json')
function append(entry) {
  const arr = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : []
  arr.push(Object.assign({ ts: Date.now() }, entry))
  fs.writeFileSync(LOG, JSON.stringify(arr, null, 2))
}

let logs = []
function record(entry) {
  logs.push(Object.assign({}, entry, { golden: true }))
  if (logs.length > 1000) logs = logs.slice(-1000)
  return logs
}

function getLogs() {
  return logs
}

module.exports = { append, LOG, record, getLogs }

