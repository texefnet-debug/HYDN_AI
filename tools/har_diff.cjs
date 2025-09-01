const fs = require('fs')
const path = require('path')

function readHar(file) {
  const raw = fs.readFileSync(file, 'utf8')
  return JSON.parse(raw).log
}

function entrySize(e) {
  if (e.response && typeof e.response._transferSize === 'number' && e.response._transferSize >= 0) return e.response._transferSize
  if (e.response && typeof e.response.bodySize === 'number' && e.response.bodySize >= 0) return e.response.bodySize
  if (e.response && e.response.content && typeof e.response.content.size === 'number') return e.response.content.size
  return 0
}

function summarize(har) {
  const pages = (har.pages || []).map(p => ({ id: p.id, title: p.title, onContentLoad: p.pageTimings && p.pageTimings.onContentLoad, onLoad: p.pageTimings && p.pageTimings.onLoad }))
  const entries = har.entries || []
  const total = entries.reduce((s, e) => s + entrySize(e), 0)
  const byUrl = {}
  for (const e of entries) {
    const url = (e.request && e.request.url) || '(unknown)'
    const size = entrySize(e)
    if (!byUrl[url]) byUrl[url] = { size: 0, count: 0, method: (e.request && e.request.method) || '' }
    byUrl[url].size += size
    byUrl[url].count += 1
  }
  const top = Object.entries(byUrl).map(([url, v]) => ({ url, size: v.size, count: v.count })).sort((a,b)=>b.size-a.size).slice(0,20)
  return { pages, entriesCount: entries.length, totalTransfer: total, top }
}

function pretty(n){ return typeof n==='number'? (n/1024).toFixed(2)+' KB' : n }

const [,,a,b] = process.argv
if (!a || !b) { console.error('Usage: node har_diff.cjs before.har after.har'); process.exit(2) }
const ha = readHar(a)
const hb = readHar(b)
const sa = summarize(ha)
const sb = summarize(hb)

console.log('Before:', a)
console.log(' pages:', sa.pages.length, ' entries:', sa.entriesCount, ' total:', sa.totalTransfer, pretty(sa.totalTransfer))
console.log('After: ', b)
console.log(' pages:', sb.pages.length, ' entries:', sb.entriesCount, ' total:', sb.totalTransfer, pretty(sb.totalTransfer))
const delta = sa.totalTransfer - sb.totalTransfer
console.log('Delta (saved):', delta, pretty(delta))

console.log('\nTop resources before:')
sa.top.slice(0,10).forEach((t,i)=> console.log(`${i+1}. ${t.url} — ${t.size} bytes (${pretty(t.size)})`))
console.log('\nTop resources after:')
sb.top.slice(0,10).forEach((t,i)=> console.log(`${i+1}. ${t.url} — ${t.size} bytes (${pretty(t.size)})`))

console.log('\nRecommendations:')
console.log('- Check large bundles listed above (icons, vendor chunks). Consider per-icon imports or tree-shaking.')
console.log('- Verify caching headers and Content-Encoding for static assets.')
console.log('- If fonts or external calls are slow, consider local hosting or preconnect.')
