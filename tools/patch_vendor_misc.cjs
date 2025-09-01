#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function patchFile(file) {
  let src = fs.readFileSync(file, 'utf8');
  const original = 'typeof window<"u"?L.useLayoutEffect:L.useEffect';
  const replacement = '((typeof L!=="undefined"&&L)?(typeof window<"u"?L.useLayoutEffect:L.useEffect):function(){})';
  let out = src.split(original).join(replacement);
  // also guard any bare L.useLayoutEffect or L.useEffect occurrences
  out = out.replace(/\bL\.useLayoutEffect\b/g, '(L==null?void 0:L.useLayoutEffect)||function(){}');
  out = out.replace(/\bL\.useEffect\b/g, '(L==null?void 0:L.useEffect)||function(){}');
  if (out !== src) {
    fs.writeFileSync(file, out, 'utf8');
    console.log('[patch] Patched', path.basename(file));
    return true;
  } else {
    console.log('[patch] No changes applied to', path.basename(file));
    return false;
  }
}

function run() {
  const dir = path.join(process.cwd(), 'dist', 'assets');
  if (!fs.existsSync(dir)) {
    console.error('[patch] dist/assets not found');
    process.exit(1);
  }
  const files = fs.readdirSync(dir).filter(f => /^vendor_misc-.*\.js$/.test(f));
  if (!files.length) {
    console.error('[patch] vendor_misc-*.js not found');
    process.exit(1);
  }
  let ok = false;
  for (const f of files) ok = patchFile(path.join(dir, f)) || ok;
  process.exit(ok ? 0 : 0);
}

run();

