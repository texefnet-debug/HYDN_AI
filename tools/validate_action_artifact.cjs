#!/usr/bin/env node
// Lightweight validator for action artifacts using Ajv if available, falls back to basic checks.
const fs = require('fs');
const path = require('path');
const artifactPath = process.argv[2];
if (!artifactPath) {
  console.error('Usage: node validate_action_artifact.cjs <path-to-artifact.json>');
  process.exit(2);
}
const schemaPath = path.join(__dirname, 'action_artifact_schema.json');
const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
function basicValidate(obj, s) {
  const missing = (s.required || []).filter(k => !(k in obj));
  if (missing.length) return { ok: false, error: 'missing required: ' + missing.join(', ') };
  return { ok: true };
}
try {
  let ajv;
  try {
    ajv = require('ajv');
  } catch (e) {
    ajv = null;
  }
  if (ajv) {
    const A = new ajv();
    const validate = A.compile(schema);
    const valid = validate(artifact);
    if (!valid) {
      console.error('INVALID ACTION ARTIFACT', JSON.stringify(validate.errors, null, 2));
      process.exit(1);
    }
    console.log('OK');
    process.exit(0);
  } else {
    const r = basicValidate(artifact, schema);
    if (!r.ok) {
      console.error('INVALID ACTION ARTIFACT (basic):', r.error);
      process.exit(1);
    }
    console.log('OK (basic)');
    process.exit(0);
  }
} catch (err) {
  console.error('validator error', err && err.stack || err);
  process.exit(3);
}
