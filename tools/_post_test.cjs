const http = require('http');
const payload = JSON.stringify({template: 'sample_campaign.js', name: 'smoke_test_manual_file'});
const opts = {hostname: '127.0.0.1', port: 9880, path: '/generate', method: 'POST', headers: {'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload)} };
const req = http.request(opts, (res) => { console.log('STATUS', res.statusCode); console.log('HEADERS', res.headers); let out=''; res.on('data', (c)=> out+=c.toString()); res.on('end', ()=> { console.log('BODY:', out.slice(0,2000)); }); });
req.on('error', (e)=> console.error('REQ ERR', e)); req.write(payload); req.end();
