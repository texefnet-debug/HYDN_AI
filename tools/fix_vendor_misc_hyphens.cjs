// Simple patcher: quote inner hyphenated keys in object literal entries like hue-rotate -> "hue-rotate"
const fs = require('fs');
const path = require('path');
const target = path.resolve(__dirname, '..', 'dist', 'assets', 'vendor_misc-DVH94DXI.js');
const bak = target + '.auto.bak';
if (!fs.existsSync(target)) {
  console.error('target not found:', target);
  process.exit(2);
}
if (!fs.existsSync(bak)) fs.copyFileSync(target, bak);
let s = fs.readFileSync(target, 'utf8');
// Regex: find occurrences like "...","hue-rotate":[{hue-rotate:[f]}],... or "hue-rotate":[{hue-rotate:[f]}]
// We'll replace object entries of the form ,hue-rotate: or {hue-rotate:
// More robust approach: match unquoted keys that contain a hyphen and are followed by a colon
s = s.replace(/(?<=\{|,)([a-zA-Z0-9_]+-[a-zA-Z0-9_-]*)(?=\s*:)/g, '"$1"');
fs.writeFileSync(target, s, 'utf8');
console.log('patched', target, '(backup at', bak, ')');
