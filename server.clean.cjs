// Defensive: remove DEBUG-like environment variables that contain URLs
// which can break `path-to-regexp` during module initialization in some
// developer environments.
for (const k of Object.keys(process.env)) {
  try {
    const v = process.env[k]
    if (typeof v === 'string' && /DEBUG/i.test(k) && /https?:\/\//.test(v)) {
      delete process.env[k]
      console.warn(`server.clean.cjs: dropped env ${k} to avoid init errors`)
    }
  } catch (_) {}
}

const express = require('express')
const path = require('path')

const app = express()
const port = process.env.PORT || 8080
const distDir = path.join(__dirname, 'dist')

app.use(express.static(distDir))

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

app.listen(port, () => {
  console.log(`Preview server listening on http://localhost:${port}`)
})
