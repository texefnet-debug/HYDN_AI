// Simple agent template for HYDN — Node.js runnable example
const { record } = require('../services/golden_logs');

async function runAgent() {
  const id = `agent-${Date.now()}`;
  const result = { id, status: 'ok', message: 'Agent ran', timestamp: Date.now() };
  record({ agentId: id, action: 'run', result });
  console.log('Agent result:', result);
}

if (require.main === module) {
  runAgent().catch(err => {
    console.error('Agent failed', err);
    process.exit(1);
  });
}

module.exports = { runAgent };
