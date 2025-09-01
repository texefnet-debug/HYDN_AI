// tools/nanobot_scheduler.cjs
// Simple scheduler: serialize write actions and allow limited concurrency for reads.
const pLimit = require('p-limit');
const workers = {
  read: Number(process.env.NANOBOT_THREADS_READ || 8),
  write: 1
};

const readLimit = pLimit(workers.read);
const writeQueue = [];
let writeRunning = false;

function enqueueWrite(fn) {
  return new Promise((resolve, reject) => {
    writeQueue.push({ fn, resolve, reject });
    drainWrites();
  });
}

async function drainWrites() {
  if (writeRunning) return;
  const item = writeQueue.shift();
  if (!item) return;
  writeRunning = true;
  try {
    const res = await item.fn();
    item.resolve(res);
  } catch (e) {
    item.reject(e);
  } finally {
    writeRunning = false;
    setImmediate(drainWrites);
  }
}

module.exports = { readLimit, enqueueWrite };
