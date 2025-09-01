#!/usr/bin/env node
const { spawnSync } = require('child_process');
const path = require('path');
const { simulateRevenue } = require('./revenue_simulator.cjs');

// Config via env
const MANUAL_MULTIPLIER = Number(process.env.MANUAL_TIME_MULTIPLIER || 10); // manual testing takes 10x slower by default
const HOURLY_RATE = Number(process.env.TESTER_HOURLY_RATE || 50); // $/hour
const RUNS_PER_MONTH = Number(process.env.TEST_RUNS_PER_MONTH || 30);
const SMOKE_SCRIPT = path.join(__dirname, 'e2e_smoke.cjs');

console.log('ROI Runner: starting smoke test...');
const start = Date.now();
const r = spawnSync(process.execPath, [SMOKE_SCRIPT], { stdio: 'inherit' });
const durationMs = Date.now() - start;
const success = r.status === 0;
console.log(`Smoke test ${success ? 'passed' : 'failed'} in ${Math.round(durationMs)}ms`);

// estimate manual time and savings
const manualMs = durationMs * MANUAL_MULTIPLIER;
const timeSavedPerRunHours = Math.max(0, (manualMs - durationMs) / 1000 / 3600);
const monthlyTimeSavedHours = timeSavedPerRunHours * RUNS_PER_MONTH;
const monthlySavings = monthlyTimeSavedHours * HOURLY_RATE;

// revenue simulator baseline (optional)
const rev = simulateRevenue({ dailyActive: 20000, conversion: 0.02, arpu: 0.5 });

console.log('--- ROI SUMMARY ---');
console.log('durationMs:', durationMs);
console.log('manual_time_multiplier:', MANUAL_MULTIPLIER);
console.log('timeSavedPerRunHours:', timeSavedPerRunHours.toFixed(4));
console.log('monthlyTimeSavedHours:', monthlyTimeSavedHours.toFixed(2));
console.log('hourlyRate:', HOURLY_RATE);
console.log('estimatedMonthlySavingsUSD:', monthlySavings.toFixed(2));
console.log('revenue_simulator sample:', rev);
console.log('To tune: set env MANUAL_TIME_MULTIPLIER, TESTER_HOURLY_RATE, TEST_RUNS_PER_MONTH');
process.exit(success ? 0 : 2);
