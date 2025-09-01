const fs = require('fs');
const path = require('path');
const MODEL_DIR = path.resolve(__dirname, '.ml');
const MODEL_PATH = path.join(MODEL_DIR, 'model.json');

function ensureModelDir(){
  if(!fs.existsSync(MODEL_DIR)) fs.mkdirSync(MODEL_DIR, { recursive: true });
}

async function train({ data = [], epochs = 10, lr = 0.1 } = {}){
  ensureModelDir();
  if(!Array.isArray(data) || data.length === 0){
    data = [];
    for(let i=0;i<20;i++){ const x = i/19; data.push({ x, y: 2*x + 0.5 + (Math.random()-0.5)*0.1 }); }
  }
  let w = 0; let b = 0;
  for(let e=0;e<epochs;e++){
    let dw = 0, db = 0;
    for(const p of data){
      const pred = w * p.x + b;
      const err = pred - p.y;
      dw += err * p.x;
      db += err;
    }
    dw = (2/data.length) * dw;
    db = (2/data.length) * db;
    w -= lr * dw;
    b -= lr * db;
    if(e % Math.max(1, Math.floor(epochs/5)) === 0){
      fs.writeFileSync(MODEL_PATH, JSON.stringify({ w, b, trainedAt: Date.now() }));
    }
    await new Promise(r => setTimeout(r, 10));
  }
  const model = { w, b, trainedAt: Date.now(), sampleCount: data.length };
  fs.writeFileSync(MODEL_PATH, JSON.stringify(model, null, 2));
  return { status: 'ok', model };
}

async function analyze({ data = [] } = {}){
  if(!fs.existsSync(MODEL_PATH)) return { status: 'error', message: 'model not found' };
  const model = JSON.parse(fs.readFileSync(MODEL_PATH, 'utf8'));
  const xs = Array.isArray(data) ? data.map(d => typeof d === 'number' ? d : d.x) : [];
  const preds = xs.map(x => ({ x, y: model.w * x + model.b }));
  return { status: 'ok', model, predictions: preds };
}

module.exports = { train, analyze, MODEL_PATH };
