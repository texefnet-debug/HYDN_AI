const fs = require('fs')
const path = require('path')
const harPath = path.join(__dirname, '..', 'localhost.har')
const outRoot = path.join(__dirname, 'extracted')

if (!fs.existsSync(harPath)) {
  console.error('HAR not found at', harPath)
  process.exit(2)
}

const har = JSON.parse(fs.readFileSync(harPath, 'utf8'))
const entries = (har.log && har.log.entries) || []
const written = []
for (const e of entries) {
  try {
    const reqUrl = (e.request && e.request.url) || ''
    if (!reqUrl) continue
    const url = new URL(reqUrl)
    let outPath = url.pathname
    if (outPath.endsWith('/')) outPath = path.join(outPath, 'index.html')
    // strip leading '/'
    if (outPath.startsWith('/')) outPath = outPath.slice(1)
    const dest = path.join(outRoot, outPath)
    const dir = path.dirname(dest)
    fs.mkdirSync(dir, { recursive: true })
    const content = e.response && e.response.content && typeof e.response.content.text === 'string'
      ? e.response.content.text
      : null
    if (content === null) continue
    if (e.response.content.encoding === 'base64') {
      const buf = Buffer.from(content, 'base64')
      fs.writeFileSync(dest, buf)
    } else {
      fs.writeFileSync(dest, content, 'utf8')
    }
    written.push(dest)
  } catch (err) {
    console.error('failed to extract entry', err && err.message)
  }
}

console.log('WROTE', written.length, 'files')
for (const w of written) console.log(' -', w)
process.exit(0)
