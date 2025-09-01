const cp = require('child_process');
const http = require('http');
const path = require('path');

function postJson(url, body){
  return new Promise((resolve, reject)=>{
    const u = new URL(url);
    const data = JSON.stringify(body);
    const opts = { hostname: u.hostname, port: u.port, path: u.pathname, method: 'POST', headers: { 'Content-Type':'application/json', 'Content-Length':Buffer.byteLength(data) } };
    const req = http.request(opts, res => {
      let b=''; res.on('data', c=>b+=c); res.on('end', ()=>{ try{ resolve(JSON.parse(b)) }catch(e){ resolve(b) } });
    });
    req.on('error', reject); req.write(data); req.end();
  });
}

const server = cp.spawn(process.execPath, [path.join(__dirname, 'ml_server.cjs')], { stdio: ['ignore','pipe','pipe'] });

server.stdout.on('data', d => process.stdout.write(d.toString()));
server.stderr.on('data', d => process.stderr.write(d.toString()));

(async ()=>{
  // wait for server
  await new Promise(r=>setTimeout(r,500));
  try{
    const trainJson = await postJson('http://127.0.0.1:9876/ml/train', { epochs: 20, lr: 0.05 });
    console.log('train api result', trainJson.model);

    const analyzeJson = await postJson('http://127.0.0.1:9876/ml/analyze', { data: [0,0.2,0.4,0.6,0.8,1] });
    console.log('analyze api result', analyzeJson.predictions);
  }catch(e){
    console.error('api test failed', e.message);
  }finally{
    server.kill();
  }
})();
