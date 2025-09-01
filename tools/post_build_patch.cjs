const fs = require('fs');
const path = require('path');

function guardVendorMisc(distDir) {
  const assetsDir = path.join(distDir, 'assets');
  if (!fs.existsSync(assetsDir)) return false;
  const files = fs.readdirSync(assetsDir).filter(f => f.includes('vendor_misc') && f.endsWith('.js'));
  let patched = false;
  files.forEach(f => {
    const fp = path.join(assetsDir, f);
    let s = fs.readFileSync(fp, 'utf8');
    const before = s;
    // simple guard: replace leading `var Je=typeof window<"u"?L.useLayoutEffect:L.useEffect` occurrences
    s = s.replace(/var\s+Je\s*=\s*typeof\s+window\s*<\s*\"u\"\s*\?\s*L\.useLayoutEffect\s*:\s*L\.useEffect/g,
      'var Je=((typeof L!=="undefined"&&L)?(typeof window<"u"?L.useLayoutEffect:L.useEffect):function(){})');
    s = s.replace(/\bL\.useLayoutEffect\b/g, '(L==null?void 0:L.useLayoutEffect)||function(){}');
    s = s.replace(/\bL\.useEffect\b/g, '(L==null?void 0:L.useEffect)||function(){}');
    if (s !== before) {
      fs.writeFileSync(fp, s, 'utf8');
      console.info('[post_build_patch] patched', fp);
      patched = true;
    }
  });
  return patched;
}

if (require.main === module) {
  const projectRoot = path.resolve(__dirname, '..');
  const dist = path.join(projectRoot, 'dist');
  const ok = guardVendorMisc(dist);
  if (!ok) {
    console.warn('[post_build_patch] no files patched (no vendor_misc chunks found or no matches)');
    process.exit(0);
  }
}
