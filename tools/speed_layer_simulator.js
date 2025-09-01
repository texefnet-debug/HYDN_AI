// tools/speed_layer_simulator.js
// Simulate a "speed layer" that emits micro-train cycles and records them to Golden Logs.
// Usage:
//   node .\tools\speed_layer_simulator.js --interval=100 --count=1000

const { record } = require('../services/golden_logs');

const argv = require('minimist')(process.argv.slice(2));
const interval = parseInt(argv.interval || argv.i || '100', 10); // ms per cycle (default 100ms)
const maxCount = parseInt(argv.count || argv.c || '0', 10); // 0 = run until stopped

let cycles = 0;
let running = true;

process.on('SIGINT', () => {
  running = false;
  console.log('\nSpeed layer simulator stopped by user');
});

console.log(`Starting speed layer simulator — interval=${interval}ms, maxCount=${maxCount || '∞'}`);

const tick = async () => {
  cycles += 1;
  const entry = {
    layer: 'speed',
    cycle: cycles,
    ts: Date.now(),
    metrics: {
      latencyMs: Math.max(1, Math.round((Math.random() * interval) / 2)),
      workUnits: Math.ceil(Math.random() * 10),
    },
    note: 'synthetic micro-train cycle'
  };
  try {
    record(entry);
  } catch (err) {
    // best-effort
    console.error('failed to record', err);
  }
  if (maxCount && cycles >= maxCount) {
    running = false;
  }
};

(async function main(){
  while(running){
    const start = Date.now();
    await tick();
    const elapsed = Date.now() - start;
    const wait = Math.max(1, interval - elapsed);
    await new Promise(r => setTimeout(r, wait));
  }
  console.log(`Speed layer simulator finished — cycles=${cycles}`);
})();
