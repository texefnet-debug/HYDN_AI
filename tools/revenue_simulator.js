// Non-destructive revenue simulator used to prototype growth/revenue curves
export function simulateRevenue({ dailyActive = 1000, conversion = 0.01, arpu = 1.0 }) {
  // daily revenue = dailyActive * conversion * arpu
  const daily = dailyActive * conversion * arpu;
  const monthly = daily * 30;
  const yearly = daily * 365;
  return { daily, monthly, yearly, inputs: { dailyActive, conversion, arpu } };
}

// Example quick-run when executed directly (node tools/revenue_simulator.js)
if (require.main === module) {
  console.log('Revenue sample:', simulateRevenue({ dailyActive: 20000, conversion: 0.02, arpu: 0.5 }));
}
