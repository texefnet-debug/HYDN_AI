#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const ASSETS = path.resolve(__dirname, '..', 'dist', 'assets');
if (!fs.existsSync(ASSETS)) { console.error('[patch_vendor_broad] no dist/assets found'); process.exit(2); }
const files = fs.readdirSync(ASSETS).filter(f=>f.endsWith('.js'));
let patched = [];
for (const f of files){
  const p = path.join(ASSETS, f);
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  // common patterns
  s = s.replace(/\bL\s*&&\s*L\.useLayoutEffect/g, '(L==null?void 0:L.useLayoutEffect)||function(){}');
  s = s.replace(/\bL\.useLayoutEffect\b/g, '(L==null?void 0:L.useLayoutEffect)||function(){}');
  s = s.replace(/\bL\.useEffect\b/g, '(L==null?void 0:L.useEffect)||function(){}');
  s = s.replace(/\bL\s*&&\s*L\.Children\b/g, '(L==null?void 0:L.Children)||{}');
  s = s.replace(/\bL\.Children\b/g, '(L==null?void 0:L.Children)||{}');
  // minified ternary forms
  s = s.replace(/typeof\s+window\s*<\s*"u"\s*\?\s*L\.useLayoutEffect\s*:\s*L\.useEffect/g,
    '((typeof L!="undefined"&&L)?(typeof window<"u"?L.useLayoutEffect:L.useEffect):function(){})');
  if (s !== before){
    fs.writeFileSync(p, s, 'utf8');
    patched.push(f);
  }
}
if (patched.length) console.log('[patch_vendor_broad] patched', patched.join(', '));
else console.log('[patch_vendor_broad] no changes');
