const fs = require('fs');
const path = require('path');
const golden = require('./golden_logs');

function proposePatch(filePath, patchText){
  const out = path.resolve(process.cwd(), 'tools', `god_patch_${Date.now()}.diff`);
  fs.writeFileSync(out, patchText, 'utf8');
  try{ if (golden && typeof golden.append === 'function') golden.append({ type: 'propose', file: filePath, patch: out }); }catch(e){}
  return out;
}

function applyPatch(filePath, newContent){
  const abs = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(abs)) throw new Error('target missing:'+abs);
  const backup = abs + `.bak.${Date.now()}`;
  fs.copyFileSync(abs, backup);
  fs.writeFileSync(abs, newContent, 'utf8');
  try{ if (golden && typeof golden.append === 'function') golden.append({ type: 'apply', file: filePath, backup, ts: Date.now() }); }catch(e){}
  return { file: abs, backup };
}

function createPreview(filePath, newContent){
  const previewDir = path.resolve(process.cwd(), 'tools', 'god_preview');
  if (!fs.existsSync(previewDir)) fs.mkdirSync(previewDir, { recursive: true });
  const out = path.join(previewDir, path.basename(filePath) + `.${Date.now()}.preview`);
  fs.writeFileSync(out, newContent, 'utf8');
  try{ if (golden && typeof golden.append === 'function') golden.append({ type: 'preview', file: filePath, preview: out, ts: Date.now() }); }catch(e){}
  return out;
}

module.exports = { proposePatch, applyPatch, createPreview };

// keep legacy helper object if other modules import it
try{
  const dna = require('./dna.cjs').dna || {};
  module.exports.GodOfCode = Object.assign({}, dna, {
    name: 'God of Code',
    role: 'Creation + Expansion',
    generateCode: function(payload){ return Object.assign({}, dna, { pillar: 'GodOfCode', action: 'generateCode', payload: payload || {}, timestamp: Date.now() }); },
    reviewCode: function(payload){ return Object.assign({}, dna, { pillar: 'GodOfCode', action: 'reviewCode', payload: payload || {}, timestamp: Date.now() }); }
  });
}catch(e){}
 
