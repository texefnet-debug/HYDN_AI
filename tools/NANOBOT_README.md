Nanobot Quick Start

Overview
- The Nanobot engine exposes actions via `tools/action_handlers.cjs` and a simple CLI at `tools/nanobot_engine.cjs`.
- Artifacts are written under `tools/*_artifacts/` by each action.

Useful commands

- Run trace synthesizer:
  node tools/nanobot_engine.cjs run observe.trace.run

- Run failure fingerprinting:
  node tools/nanobot_engine.cjs run observe.fingerprint.run

- Run canary heuristics:
  node tools/nanobot_engine.cjs run reliability.canary.assess

- Apply ops world:
  node tools/nanobot_engine.cjs run ops.world.apply

Notes
- Actions are idempotent and write artifacts; they do not auto-commit changes unless explicitly enabled.
- Use `NANOBOT_ALLOW_FIX=1` to allow actions that modify files to actually apply changes (many actions are dry-run by default).
