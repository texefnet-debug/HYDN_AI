const fs = require('fs');
const path = 'N:/Downloads/HYDN_AI/dist/assets/vendor_misc-DVH94DXI.js';
const s = fs.readFileSync(path, 'utf8');
const reported = 14804;
const idxOfVarJe = s.indexOf('var Je');
console.log('file length', s.length);
console.log('index of "var Je"', idxOfVarJe);
const start = Math.max(0, reported - 120);
const end = Math.min(s.length, reported + 120);
console.log('report window start', start, 'end', end, 'len', end - start);
const window = s.slice(start, end);
console.log('----WINDOW----');
console.log(window);
console.log('----WINDOW CHARS WITH CODES (around reported index)----');
const startIdx = Math.max(0, reported - 40);
const endIdx = Math.min(s.length, reported + 40);
for (let i = startIdx; i < endIdx; i++) {
  const ch = s[i] || '';
  const visible = ch === '\n' ? '\\n' : ch === '\r' ? '\\r' : ch;
  console.log(i, visible, ch ? ch.charCodeAt(0) : '');
}
console.log('\nSLICE:\n' + s.slice(startIdx, endIdx));
