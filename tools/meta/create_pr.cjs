#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const god = require('../../services/god_of_code.cjs');

const diffFile = process.argv[2];
if (!diffFile || !fs.existsSync(diffFile)) {
  console.error('usage: node create_pr.cjs <diff-file>');
  process.exit(2);
}

const diff = fs.readFileSync(diffFile,'utf8');
const out = path.join(__dirname, '..', 'action_artifacts', `meta_pr_local_${Date.now()}.json`);
const rec = { createdAt: Date.now(), diffFile, diffSnippet: diff.slice(0,1024), note: 'Local PR scaffold - review and create real PR manually or wire GH token' };
fs.writeFileSync(out, JSON.stringify(rec, null, 2), 'utf8');
console.log('[create_pr] wrote', out);
