const fs = require('fs');
const path = require('path');
const target = path.resolve(__dirname, '..', 'dist', 'assets', 'vendor_misc-D1iri7jJ.js');
let s = fs.readFileSync(target, 'utf8');
const before = s;
// Replace later redeclaration like: var Je=typeof window<"u"?L.useLayoutEffect:L.useEffect,se=new WeakMap;
// with a safe re-assignment that doesn't access L if undefined.
const re = /var\s+Je\s*=\s*typeof\s+window\s*<\s*"u"\s*\?\s*L\.useLayoutEffect\s*:\s*L\.useEffect\s*(,\s*se\s*=\s*new\s+WeakMap\s*)?;/;
if(re.test(s)){
  s = s.replace(re, 'Je = (typeof L!=="undefined"&&L?(typeof window<"u"?L.useLayoutEffect:L.useEffect):Je);$1');
  fs.writeFileSync(target, s, 'utf8');
  console.log('patched redeclaration in', target);
} else {
  console.log('pattern not found, no change');
}

// sanity length diff
console.log('length before:', before.length, 'after:', s.length);
