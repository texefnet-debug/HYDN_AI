#!/usr/bin/env node
// tools/diagnostics/compare_vendor_served.cjs
// Compare captured served vendor JS with local dist/assets vendor bundles by SHA1
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const SERVED = path.resolve(__dirname, '..', 'health_artifacts', 'served_vendor.js')
const ASSETS = path.resolve(process.cwd(), 'dist', 'assets')

function sha1(buf) { return crypto.createHash('sha1').update(buf).digest('hex') }

function run() {
  if (!fs.existsSync(SERVED)) { console.error('[compare_vendor_served] missing served_vendor.js'); process.exit(2) }
  if (!fs.existsSync(ASSETS)) { console.error('[compare_vendor_served] missing dist/assets'); process.exit(3) }
  const servedBuf = fs.readFileSync(SERVED)
  const servedHash = sha1(servedBuf)
  const files = fs.readdirSync(ASSETS).filter(f => /vendor_.*\.js|vendor.*\.js/.test(f))
  const matches = []
  for (const f of files) {
    const buf = fs.readFileSync(path.join(ASSETS, f))
    const h = sha1(buf)
    if (h === servedHash) matches.push({ file: f, sha1: h, size: buf.length })
  }
  console.log(JSON.stringify({ served: { file: 'served_vendor.js', sha1: servedHash, size: servedBuf.length }, localMatches: matches, scanned: files.length }, null, 2))
}

run()

