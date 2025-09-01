// CommonJS runner for revenue_simulator so `node tools/revenue_simulator.cjs` works
function simulateRevenue({ dailyActive = 1000, conversion = 0.01, arpu = 1.0 } = {}) {
  const daily = dailyActive * conversion * arpu;
  const monthly = daily * 30;
  const yearly = daily * 365;
  return { daily, monthly, yearly, inputs: { dailyActive, conversion, arpu } };
}

if (require.main === module) {
  const sample = simulateRevenue({ dailyActive: 20000, conversion: 0.02, arpu: 0.5 });
  console.log('Revenue sample:', sample);
}

module.exports = { simulateRevenue };
