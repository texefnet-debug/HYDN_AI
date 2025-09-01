#!/usr/bin/env node
// Compact and archive raw health artifacts to reduce noise in exports.
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'health_artifacts');
const RAW = path.join(OUT, 'raw_archive');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
if (!fs.existsSync(RAW)) fs.mkdirSync(RAW, { recursive: true });

// Read compact level
const COMPACT_LEVEL = process.env.COMPACT_LEVEL || process.env.HEALTH_COMPACT_LEVEL || 'low'; // low|medium|high
function truncate(s, n=300){ if (!s) return s; return (s.length>n) ? s.slice(0,n)+'...('+s.length+' chars)' : s; }

// Move large raw files (ui_console.log, ui_network.har, unified_report.md large sections) into raw_archive
const candidates = ['ui_console.log','ui_network.har','unified_report.md','unified_report.json'];
for (const c of candidates){
  const p = path.join(OUT, c);
  if (fs.existsSync(p)){
    // archival behavior depends on compact level: medium/high -> archive; low -> keep
    const dest = path.join(RAW, `${Date.now()}-${c}`);
    try{
      if (COMPACT_LEVEL === 'low') {
        // keep raw in place, but create a small preview trimmed file
        const txt = fs.readFileSync(p,'utf8');
        fs.writeFileSync(path.join(OUT, `${c}.preview.txt`), truncate(txt, 1000), 'utf8');
        console.log('[health_compact] previewed', c);
      } else {
        fs.renameSync(p,dest);
        console.log('[health_compact] archived', c);
      }
    }catch(e){ console.warn('[health_compact] failed to archive/preview', c, e && e.message); }
  }
}

// Trim unified_report.json to minimal summary if present
const unified = path.join(OUT, 'unified_report.json');
if (fs.existsSync(unified)){
  try{
    const j = JSON.parse(fs.readFileSync(unified,'utf8'));
    const small = {
      generated: j.generated || new Date().toISOString(),
      summary: j.summary || (j && j.report && j.report.summary) || null,
      keyFindings: j.keyFindings || null
    };
    // truncate long text in keyFindings when medium/high
    if (small.keyFindings && COMPACT_LEVEL !== 'low'){
      if (Array.isArray(small.keyFindings)) small.keyFindings = small.keyFindings.map(k=> truncate(k, COMPACT_LEVEL==='high'?200:100));
      else small.keyFindings = truncate(String(small.keyFindings), COMPACT_LEVEL==='high'?200:100);
    }
    fs.writeFileSync(path.join(OUT,'unified_report.min.json'), JSON.stringify(small, null, 2));
    console.log('[health_compact] wrote unified_report.min.json');
  }catch(e){ console.warn('[health_compact] failed to compact unified_report.json', e && e.message); }
}

console.log('[health_compact] done');
