const { train, analyze, MODEL_PATH } = require('../ml_service.cjs');
(async ()=>{
  console.log('train start');
  const r = await train({ epochs: 30, lr: 0.05 });
  console.log('train result', r.model);
  const a = await analyze({ data: [0, 0.25, 0.5, 0.75, 1] });
  console.log('analyze result', a.predictions);
})();
