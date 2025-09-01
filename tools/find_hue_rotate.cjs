const fs = require('fs');
const path = 'N:/Downloads/HYDN_AI/dist/assets/vendor_misc-DVH94DXI.js';
const s = fs.readFileSync(path, 'utf8');
const needle = 'hue-rotate';
let idx = s.indexOf(needle);
while (idx !== -1) {
  const start = Math.max(0, idx - 40);
  const end = Math.min(s.length, idx + 40);
  console.log('found at', idx);
  console.log('context:', s.slice(start, end));
  console.log('---');
  idx = s.indexOf(needle, idx + 1);
}
console.log('done');
