const fs = require('fs');
const path = process.argv[2];
const needle = process.argv[3];
if(!path || !needle) { console.error('Usage: node find_in_file.cjs <file> <needle>'); process.exit(2); }
const content = fs.readFileSync(path,'utf8');
const idx = content.indexOf(needle);
if(idx === -1) { console.log('NOT FOUND'); process.exit(0); }
console.log('FOUND at', idx);
console.log(content.slice(Math.max(0,idx-120), idx+120));
