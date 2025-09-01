Coder Onboarding — HYDN Meta Expansion

Purpose

As of right now, everyone on HYDN is treated as a coder: contributors, agents, and automated workers. This doc explains the minimum steps to start coding, testing, and shipping small agents that expand the project into the meta-universe.

Goals

- Ramp new contributors to build and run small agents within 5 minutes.
- Provide a safe, auditable pattern for automated agents to act and learn.
- Encourage incremental, test-first contributions.

Quick start

1. Install deps (node is required):

```powershell
npm install
```

2. Run the sample agent template (fast smoke-run):

```powershell
node .\tools\agent_template.js
```

3. Read the Golden Logs to see recorded actions (in-memory store for now):

- Golden Logs live in `services/golden_logs.js` and are printed in the UI under System Logs.

Minimum agent pattern

- Write idempotent functions that accept a small payload and return a JSON result.
- Log every action by calling `services/golden_logs.record()` where possible.
- Prefer stateless micro-tasks that are easy to unit test.

Example task flow

1. Agent reads a short task spec (title, inputs, expected outcome).
2. Agent executes locally (parse, run, return result).
3. Agent records the result to Golden Logs.
4. Agent emits a minimal artifact (file, JSON) and exits.

Coding standards

- Keep functions small (<= 200 LOC). Prefer pure functions.
- Add unit tests under `tests/` for each public function.
- Use clear commit messages and small PRs.

Safety & Governance

- Any action that interacts with external systems must be flagged and gated behind human approval or a policy-check hook.
- All monetization flows require explicit opt-in and a review step.

Next steps (recommended)

- Wire the `tools/agent_template.js` into a GitHub Action to run on PRs.
- Create a set of starter issues labeled `good-first-agent` with small coding tasks.
- Expand the `services/coder_bootcamp.js` to include unit tests and a web UI for onboarding.

If you want, I can: (A) wire these files into the dashboard UI, (B) add tests and a GitHub Action, or (C) expand `coder_bootcamp` with curriculum modules now.
