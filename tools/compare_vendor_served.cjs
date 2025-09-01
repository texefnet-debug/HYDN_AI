const fs = require('fs');
const crypto = require('crypto');
const http = require('http');
const path = require('path');

function sha256(buf){
  return crypto.createHash('sha256').update(buf).digest('hex');
}

// Dynamically locate the vendor_misc chunk in dist/assets
const assetsDir = path.resolve(__dirname, '..', 'dist', 'assets');
function findVendorMisc() {
  if (!fs.existsSync(assetsDir)) return null
  const files = fs.readdirSync(assetsDir).filter(f => /^vendor_misc-.*\.js$/.test(f))
  return files[0] || null
}
const fileName = findVendorMisc();
if (!fileName) {
  console.error('no vendor_misc-*.js found in', assetsDir)
  process.exit(3)
}
const localPath = path.join(assetsDir, fileName);
// static dist server runs on 8080 in this session
const url = `http://localhost:8080/assets/${fileName}`;

(async function(){
  try{
    if (!fs.existsSync(localPath)){
      console.error('local file missing', localPath);
      process.exit(3);
    }
    const local = fs.readFileSync(localPath);
    const localHash = sha256(local);
    console.log('local.path', localPath);
    console.log('local.size', local.length);
    console.log('local.sha256', localHash, '(len', localHash.length + ')');

    const data = await new Promise((resolve, reject)=>{
      const req = http.get(url, res=>{
        const { statusCode } = res;
        if (statusCode !== 200) {
          const msg = 'bad status '+statusCode;
          reject(new Error(msg));
          res.resume();
          return;
        }
        const bufs = [];
        res.on('data', c=>bufs.push(c));
        res.on('end', ()=>resolve(Buffer.concat(bufs)));
      });
      req.on('error', reject);
    });

    const remoteHash = sha256(data);
    console.log('remote.url', url);
    console.log('remote.size', data.length);
    console.log('remote.sha256', remoteHash, '(len', remoteHash.length + ')');
    console.log('match', localHash === remoteHash);
    process.exit(localHash === remoteHash ? 0 : 4);
  }catch(err){
    console.error('error', String(err && err.message));
    process.exit(2);
  }
})();
