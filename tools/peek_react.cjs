const fs = require('fs');
const p = 'N:/Downloads/HYDN_AI/dist/assets/vendor_react-COIeY3q3.js';
if (!fs.existsSync(p)) { console.error('no-file', p); process.exit(2) }
const s = fs.readFileSync(p, 'utf8');
console.log(s.slice(0,4000));
