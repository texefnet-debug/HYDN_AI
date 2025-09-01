#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const god = require('../../services/god_of_code');

const outDir = path.join(__dirname,'..','action_artifacts');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const targetFile = process.argv[2] || 'server.cjs';
const patch = `--- a/${targetFile}\n+++ b/${targetFile}\n@@\n+// PR shepherd patch applied by nanobot\n`;
const diffPath = god.proposePatch(targetFile, patch);
const artifact = { action: 'meta.pr.open', diff: diffPath, proposedTo: targetFile, ts: Date.now() };
const out = path.join(outDir, `meta_pr_${Date.now()}.json`);
fs.writeFileSync(out, JSON.stringify(artifact, null, 2));
console.log('[pr_shepherd] wrote', out);
