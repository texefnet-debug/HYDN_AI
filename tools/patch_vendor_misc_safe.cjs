const fs = require('fs');
const path = require('path');
const file = path.resolve(__dirname, '..', 'dist', 'assets', 'vendor_misc-DVH94DXI.js');
if(!fs.existsSync(file)){
  console.error('file not found', file);
  process.exit(2);
}
let src = fs.readFileSync(file, 'utf8');
const original = 'typeof window<"u"?L.useLayoutEffect:L.useEffect';
const replacement = '((typeof L!=="undefined"&&L)?(typeof window<"u"?L.useLayoutEffect:L.useEffect):function(){})';
src = src.split(original).join(replacement);
// also guard any bare L.useLayoutEffect or L.useEffect occurrences
src = src.replace(/\bL\.useLayoutEffect\b/g, '(L==null?void 0:L.useLayoutEffect)||function(){}');
src = src.replace(/\bL\.useEffect\b/g, '(L==null?void 0:L.useEffect)||function(){}');
fs.writeFileSync(file, src, 'utf8');
console.log('patched', file);
