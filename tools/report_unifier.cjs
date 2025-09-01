#!/usr/bin/env node
// tools/report_unifier.cjs
const fs = require('fs');
const path = require('path');

const ART_DIR = path.resolve(__dirname, 'health_artifacts');
if (!fs.existsSync(ART_DIR)) fs.mkdirSync(ART_DIR, { recursive: true });

function collectJson(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => ({ path: path.join(dir,f), name: f, data: JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')) }));
}

const items = collectJson(ART_DIR);
const unified = { generated: Date.now(), items: items.map(i=>({ name: i.name, summary: i.data })) };
fs.writeFileSync(path.join(ART_DIR,'unified_report.json'), JSON.stringify(unified, null, 2));

function findItem(name){
  return items.find(i => i.name === name)
}

function boolToUp(ok){ return ok ? 'up' : 'down' }

function buildKingSummary(){
  const api = findItem('api.json')?.data?.results || {}
  const health = findItem('health_report.json')?.data?.steps || {}
  const uiSum = findItem('ui_summary.json')?.data || {}
  const ports = findItem('ports.json')?.data?.results || {}

  const apiOk = [api['ml-health']?.ok, api['ml-metrics']?.ok, api['generator-root']?.ok].every(Boolean)
  const webhookOk = !!api['webhook-metrics']?.ok
  const uiFail = (health?.ui?.status || '').toLowerCase() === 'fail'
  const consoleErr = !!uiSum.consoleError

  const devUp = !!ports.dev?.ok
  const mlUp = !!ports.ml?.ok
  const genUp = !!ports.generator?.ok
  const whUp = !!ports.webhook?.ok

  const apiText = apiOk ? 'APIs are healthy (ML and Generator responding)' : 'APIs show warnings or partial availability'
  const uiText = uiFail || consoleErr ? 'UI has failing checks (console errors detected)' : 'UI checks look clean'
  const whText = webhookOk ? 'Webhook metrics reachable' : 'Webhook metrics not reachable'
  const portsText = `Ports — dev:${boolToUp(devUp)}, ml:${boolToUp(mlUp)}, generator:${boolToUp(genUp)}, webhook:${boolToUp(whUp)}`

  const recs = []
  if (uiFail || consoleErr) recs.push('re-run UI smoke, inspect console, fix CORS or runtime errors')
  if (!webhookOk || !whUp) recs.push('start webhook server on 9980 or disable its check if optional')
  if (!devUp) recs.push('serve dist/ on 8080 (static_dist_server or npm run preview:prod)')
  const recText = recs.length ? `Next: ${recs.join('; ')}.` : 'All green. Keep services running and proceed.'

  const paragraph = `${apiText}. ${uiText}. ${whText}. ${portsText}. ${recText}`
  return paragraph
}

const md = ['FOR YOU MY KING', '', buildKingSummary(), '', '# Unified Health Report', '', `Generated: ${new Date().toISOString()}`, ''];
for (const it of items) {
  md.push(`## ${it.name}`);
  md.push('```json');
  md.push(JSON.stringify(it.data, null, 2));
  md.push('```\n');
}
fs.writeFileSync(path.join(ART_DIR,'unified_report.md'), md.join('\n'));
console.log('[report_unifier] wrote unified_report.md/json in', ART_DIR);
