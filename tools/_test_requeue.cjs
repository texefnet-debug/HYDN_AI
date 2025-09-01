const http = require('http');
const data = JSON.stringify({ taskId: 9999999999999 });
const opts = { hostname: '127.0.0.1', port: 9980, path: '/requeue', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } };
const req = http.request(opts, res => { console.log('STATUS', res.statusCode); let b=''; res.on('data', c => b+=c); res.on('end', ()=>{ console.log('BODY', b); }); });
req.on('error', e => console.error('ERR', e.message));
req.write(data); req.end();
