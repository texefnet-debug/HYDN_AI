#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const registry = require('./action_registry.cjs');

function safeWriteArtifact(name, data){
  const p = path.join(__dirname, `action_${name}_${Date.now()}.json`);
  fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
  return p;
}

// collect logs: gather golden_logs and registry snapshot
function collectLogs(ctx){
  const logs = { golden: null, registry: null, time: Date.now(), ctx };
  try{ logs.golden = fs.readFileSync(path.join(__dirname,'golden_logs.json'),'utf8'); }catch(e){ logs.golden = 'missing'; }
  try{ logs.registry = fs.readFileSync(path.join(__dirname,'nanobot_registry.json'),'utf8'); }catch(e){ logs.registry='missing'; }
  const pathOut = safeWriteArtifact('collect_logs', logs);
  return { ok:true, path: pathOut };
}

// restart process: simulated - writes record only
function restartProcess(ctx){
  const rec = { action:'restart_process', ctx, time: Date.now() };
  const p = safeWriteArtifact('restart_process', rec);
  return { ok:true, path:p };
}

// rollback recent changes: simulated - writes record only
function rollback(ctx){
  const rec = { action:'rollback', ctx, time: Date.now() };
  const p = safeWriteArtifact('rollback', rec);
  return { ok:true, path:p };
}

// autoscale: simulated - writes record
function autoscale(ctx){
  const rec = { action:'autoscale', ctx, time: Date.now() };
  const p = safeWriteArtifact('autoscale', rec);
  return { ok:true, path:p };
}

// Observe actions: run trace synth, intent telemetry, failure fingerprint
function runTraceSynth(ctx){
  const target = (ctx && ctx.target) || 'http://localhost:8080';
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'observe','trace_synthesizer.cjs'), target], { encoding: 'utf8' });
  const rec = { action: 'observe.trace.run', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('observe_trace', rec);
  return { ok:true, path: p };
}

function runIntentTelemetry(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'observe','intent_telemetry.cjs')], { encoding: 'utf8' });
  const rec = { action: 'observe.intent.run', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('observe_intent', rec);
  return { ok:true, path: p };
}

function runFailureFingerprint(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'observe','failure_fingerprint.cjs')], { encoding: 'utf8' });
  const rec = { action: 'observe.fingerprint.run', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('observe_fingerprint', rec);
  return { ok:true, path: p };
}

registry.register('collect_logs', collectLogs);
registry.register('restart_process', restartProcess);
registry.register('rollback', rollback);
registry.register('autoscale', autoscale);
registry.register('observe.trace.run', runTraceSynth);
registry.register('observe.intent.run', runIntentTelemetry);
registry.register('observe.fingerprint.run', runFailureFingerprint);
// reliability actions
function runChaosShadow(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'reliability','chaos_shadow.cjs')], { encoding: 'utf8' });
  const rec = { action: 'reliability.chaos.run', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('reliability_chaos', rec);
  return { ok:true, path: p };
}

function runCanary(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'reliability','canary_heuristics.cjs')], { encoding: 'utf8' });
  const rec = { action: 'reliability.canary.assess', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('reliability_canary', rec);
  return { ok:true, path: p };
}

function runDrift(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'reliability','drift_sensors.cjs')], { encoding: 'utf8' });
  const rec = { action: 'reliability.drift.scan', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('reliability_drift', rec);
  return { ok:true, path: p };
}

// runtime actions
function runAutoRollback(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'runtime','auto_rollback.cjs')], { encoding: 'utf8' });
  const rec = { action: 'runtime.rollback.auto', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('runtime_rollback', rec);
  return { ok:true, path: p };
}
registry.register('reliability.chaos.run', runChaosShadow);
registry.register('reliability.canary.assess', runCanary);
registry.register('reliability.drift.scan', runDrift);
registry.register('runtime.rollback.auto', runAutoRollback);
// ops actions
function runWorldApply(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'ops','world_apply.cjs')], { encoding: 'utf8' });
  const rec = { action: 'ops.world.apply', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('ops_world_apply', rec);
  return { ok:true, path: p };
}

// security actions
function runSecretsGuardian(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'security','secrets_guardian.cjs')], { encoding: 'utf8' });
  const rec = { action: 'security.secrets.scan', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('security_secrets', rec);
  return { ok:true, path: p };
}
registry.register('ops.world.apply', runWorldApply);
registry.register('security.secrets.scan', runSecretsGuardian);

// quick fix (write actions are serialized within the action itself)
function runQuickFix(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'nanobot_actions','quick_fix.cjs')], { encoding: 'utf8' });
  const rec = { action: 'quick_fix', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('quick_fix', rec);
  return { ok:true, path: p };
}
registry.register('quick_fix', runQuickFix);
module.exports['quick_fix'] = runQuickFix;

// quality actions
function runIntentLint(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'quality','intent_lint.cjs')], { encoding: 'utf8' });
  const rec = { action: 'quality.intent.lint', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('quality_intent_lint', rec);
  return { ok:true, path: p };
}

function runContractFuzzer(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'quality','contract_fuzzer.cjs')], { encoding: 'utf8' });
  const rec = { action: 'quality.contract.fuzz', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('quality_contract_fuzz', rec);
  return { ok:true, path: p };
}

registry.register('quality.intent.lint', runIntentLint);
registry.register('quality.contract.fuzz', runContractFuzzer);

// knowledge actions
function runRecipeEvolver(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'knowledge','recipe_evolver.cjs')], { encoding: 'utf8' });
  const rec = { action: 'knowledge.recipe.evolver', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('knowledge_recipe_evolver', rec);
  return { ok:true, path: p };
}

function runDnaAutocomplete(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'knowledge','dna_autocomplete.cjs')], { encoding: 'utf8' });
  const rec = { action: 'knowledge.dna.autocomplete', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('knowledge_dna_autocomplete', rec);
  return { ok:true, path: p };
}

registry.register('knowledge.recipe.evolver', runRecipeEvolver);
registry.register('knowledge.dna.autocomplete', runDnaAutocomplete);

// expose mappings for CLI
module.exports['quality.intent.lint'] = runIntentLint;
module.exports['quality.contract.fuzz'] = runContractFuzzer;
module.exports['knowledge.recipe.evolver'] = runRecipeEvolver;
module.exports['knowledge.dna.autocomplete'] = runDnaAutocomplete;

// expose quick_fix last so CLI can call it
module.exports['quick_fix'] = runQuickFix;

// ensure quick_fix is reachable from the exported handlers object
module.exports['quick_fix'] = runQuickFix;

module.exports = { collectLogs, restartProcess, rollback, autoscale, runTraceSynth, runIntentTelemetry, runFailureFingerprint, runChaosShadow, runCanary, runDrift, runAutoRollback, runWorldApply, runSecretsGuardian, quick_fix: runQuickFix };

// Also expose by action-name for nanobot_engine CLI convenience
module.exports['observe.trace.run'] = runTraceSynth;
module.exports['observe.intent.run'] = runIntentTelemetry;
module.exports['observe.fingerprint.run'] = runFailureFingerprint;
module.exports['reliability.chaos.run'] = runChaosShadow;
module.exports['reliability.canary.assess'] = runCanary;
module.exports['reliability.drift.scan'] = runDrift;
module.exports['runtime.rollback.auto'] = runAutoRollback;
module.exports['ops.world.apply'] = runWorldApply;
module.exports['security.secrets.scan'] = runSecretsGuardian;
// ensure quality & knowledge actions are exposed for CLI (added after the main export)
module.exports['quality.intent.lint'] = runIntentLint;
module.exports['quality.contract.fuzz'] = runContractFuzzer;
module.exports['knowledge.recipe.evolver'] = runRecipeEvolver;
module.exports['knowledge.dna.autocomplete'] = runDnaAutocomplete;

// meta PR shepherd
function runMetaPROpen(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'meta','pr_shepherd.cjs'), (ctx && ctx.target) || 'server.cjs'], { encoding: 'utf8' });
  const rec = { action: 'meta.pr.open', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('meta_pr_open', rec);
  return { ok:true, path: p };
}
registry.register('meta.pr.open', runMetaPROpen);
module.exports['meta.pr.open'] = runMetaPROpen;

function runMLMonster(ctx){
  const out = require('child_process').spawnSync('node', [path.join(__dirname,'..','services','ml_monster.cjs')], { encoding: 'utf8' });
  const rec = { action: 'ml.monster.run', stdout: out.stdout, stderr: out.stderr, status: out.status, time: Date.now() };
  const p = safeWriteArtifact('ml_monster', rec);
  return { ok:true, path: p };
}
registry.register('ml.monster.run', runMLMonster);
module.exports['ml.monster.run'] = runMLMonster;
