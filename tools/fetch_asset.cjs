const http = require('http');
const url = 'http://127.0.0.1:8080/assets/vendor_misc-DVH94DXI.js';
http.get(url, (res)=>{
  console.log('STATUS', res.statusCode);
  console.log('CT', res.headers['content-type']);
  console.log('CE', res.headers['content-encoding']);
  console.log('LEN', res.headers['content-length']);
  let body = '';
  res.setEncoding('utf8');
  res.on('data', c=>{ if (body.length<5000) body += c });
  res.on('end', ()=>{
    console.log('BODY_SNIPPET_START');
    console.log(body.slice(0,1200));
    console.log('BODY_SNIPPET_END');
  });
}).on('error', e=>{ console.error('ERR', e.message); process.exit(2) });
