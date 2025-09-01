const http = require('http');
const fs = require('fs');
const url = 'http://localhost:8080/assets/vendor_misc-D1iri7jJ.js';
const out = 'tools/_vendor_remote.js';

http.get(url, res=>{
  if (res.statusCode !== 200){
    console.error('bad status', res.statusCode);
    process.exit(2);
  }
  const bufs = [];
  res.on('data', c=>bufs.push(c));
  res.on('end', ()=>{
    fs.writeFileSync(out, Buffer.concat(bufs));
    console.log('saved', out, fs.statSync(out).size);
  });
}).on('error', e=>{ console.error('error', e.message); process.exit(3); });
