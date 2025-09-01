AGENT POLICY — Autonomous Agents (Nanobots)
===========================================

Scope
-----
This document defines allowed powers, required responsibilities, and creator expectations for the autonomous agents that operate in this repository (the "nanobots"). It is a concise, operational charter meant to be human-readable and machine-enforceable.

Powers (what agents may do)
- Read any repository file and diagnostic artifact under `tools/`.
- Propose and create local patches (small, targeted edits).
- Apply low-risk automated fixes when allowed by environment flags.
- Run diagnostics, linters, unit tests, and Playwright probes.
- Create and move diagnostic artifacts under `tools/*` and `tools/health_artifacts/*`.

Responsibilities (what agents must do)
- Always create a timestamped backup of any file before modifying it. Backups must be stored next to the file as `<file>.bak.<ts>` and referenced in the action artifact.
- Emit an action artifact for every write with: agent id, intent, diff (or path to diff), backups, test outputs, success flag, and rollback instructions.
- Respect commit guard: never run commit/push unless `ALLOW_NANOBOT_COMMIT=1` (or equivalent) is explicitly set in the environment.
- Run fast sanity checks after any change (build, lint, unit tests, Playwright smoke). If checks fail, automatically revert to the nearest backup and emit a failure artifact.
- Mask or redact secrets from any exported artifact.

Creator expectations (Shae Sumrall)
- Safety-first: automated changes must be reversible and auditable.
- Explicit opt-in for high-impact ops (commits, pushes, production deploys). Human approval required for production rollout.
- Minimal noise: exported artifacts must be compacted by default; raw archives may be retained locally under `tools/health_artifacts/raw_archive`.
- Clear visibility: each automated change must include a one-line summary and a brief remediation suggestion.

Enforcement & Audit Rules
- Action artifacts must follow the schema in `tools/action_artifact_schema.json`.
- Playwright health gate: require no JS runtime TypeErrors and no SPA 404s for required routes to mark UI healthy.
- COMPACT_LEVEL default: `medium` for exports; use `high` to archive raw artifacts locally.

Success Criteria
- Every automatic change has a backup and an action artifact in `tools/action_artifacts/`.
- Local build + unit tests + Playwright smoke are green after change.
- No new runtime TypeErrors in `tools/health_artifacts/ui_results.compact.json`.

Short rollback pattern
----------------------
Restore the nearest backup, rebuild, and re-run the smoke probe:

```
mv server.cjs.bak.1756726 server.cjs
npm run build
node tools/health_ui_playwright.cjs http://localhost:8080
```

Notes
-----
This policy is intentionally concise. For automation that changes large parts of the codebase, prefer creating a PR artifact and require human review before merge or push.
