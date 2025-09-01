# HYDN_AI — Dashboard

[![ci-full-gate](https://github.com/<OWNER>/<REPO>/actions/workflows/playwright-full.yml/badge.svg)](https://github.com/<OWNER>/<REPO>/actions/workflows/playwright-full.yml)

Quickstart

1. Install dependencies

```bash
npm install
```

2. Copy environment example and edit

```bash
cp .env.example .env
# fill values in .env
```

3. Start local dev server

```bash
npm run dev
```

4. Optional: Start local services used by the app

- Start all dev services: `node tools/dev_servers/start_all.cjs`
- Stop all dev services: `node tools/dev_servers/stop_all.cjs`
- Individual services (default ports):
  - ML service (9876): `node tools/dev_servers/ml_server.cjs`
  - Generator service (9880): `node tools/dev_servers/generator_server.cjs`
  - Webhook receiver (9980): `node tools/dev_servers/webhook_server.cjs`

Service scripts live under `tools/dev_servers/`. Backfills were added to replace legacy paths.

Local Service Map

- Vite Dev: http://localhost:8080 (see `vite.config.ts` `server.port`)
- Preview (Playwright): http://127.0.0.1:4175 (see `playwright.config.ts`)
- Prod Preview: `node server.cjs` serves `dist/` (PORT default 8080)
- Prod Server (enhanced): `server.cjs` (Express, PORT default 8080)
  - POST `/api/create-checkout-session` (Stripe or simulated)
  - POST `/api/integrations/save`
  - GET `/api/integrations/status`
  - Serves static `dist/` with precompressed `.br/.gz`
- ML Server: `tools/dev_servers/ml_server.cjs` (PORT `ML_PORT` default 9876)
  - GET `/health`
  - POST `/ml/train`
  - POST `/ml/analyze`
  - GET `/metrics`
  - GET `/` status page
- Generator Server: `tools/dev_servers/generator_server.cjs` (PORT `GENERATOR_PORT` default 9880)
  - GET `/templates`
  - POST `/generate`
  - GET `/generated`
  - GET `/metrics`
  - GET `/` status page
- Webhook Receiver: `tools/dev_servers/webhook_server.cjs` (PORT `WEBHOOK_PORT` default 9980)
  - POST `/requeue` (accepts `{ taskId }` or `{ template, name, owner }`)
  - GET `/results` → `{ ok, results, failedLogs }`
  - GET `/log?file=failed_response_*.log`
  - GET `/metrics`
  - Any other POST: logs body and returns `{ ok: true }`
- Worker: `tools/auto_worker.cjs`
  - Reads/writes `tools/tasks.json` and `tools/task_results.json`
  - Uses `GENERATOR_SERVER` (default http://127.0.0.1:9880)
  - Notifies `GENERATOR_WEBHOOK` if set

Environment Variables

- Client-exposed (used in UI):
  - `VITE_GENERATOR_WEBHOOK` (default http://127.0.0.1:9980)
  - `VITE_ML_SERVER` (default http://127.0.0.1:9876)
  - `VITE_GENERATOR_SERVER` (default http://127.0.0.1:9880)
- Server-side:
  - `PORT` (static servers), `GENERATOR_PORT`, `WEBHOOK_PORT`, `ML_PORT`
  - Optional Stripe: `STRIPE_SECRET_KEY`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_STARTER`

Run Order (local)

- `npm run start:generator` → http://127.0.0.1:9880
- `npm run start:webhook` → http://127.0.0.1:9980
- `npm run start:ml` → http://127.0.0.1:9876
- `npm run dev` (UI) with `.env` including the `VITE_*` vars above

Notes

- The app reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` at build time. Use `.env` for dev.
- The project includes small helper scripts under `tools/` for local automation (enqueue worker, scaffold pages).
- For production static preview, run `npm run preview:prod` which serves `dist/` via `server.cjs`.
- Postbuild inject: this repo copies `public/vendor/**` into `dist/assets/**` after `vite build` via `tools/ops/postbuild_inject.cjs` so legacy consumers can import from assets.

WebSockets

- None actively used in the app/services. `NetworkManager` lists a placeholder `wss://api.hydn.ai/ws` but does not open a socket. No ws/socket.io servers exist in this repo.

Fast Mode

- Config: `.codexrc.json` controls editor/agent preferences used by local tools.
- Scripts respect fast mode: `typecheck` and Playwright wrappers skip when `skipValidationsByDefault` is true.
- Override per-run: set `CODEX_FAST_MODE=0` or `CODEX_SKIP_VALIDATIONS=0` to force validations.

Quick Launcher

 - Windows PowerShell: `./tools/codex_launch.ps1` (sets approvals=never, sandbox=danger-full-access, network=enabled, then runs Codex from repo root)
- Windows cmd: `tools\codex_launch.cmd`
- Pass extra args: `./tools/codex_launch.ps1 -- "your prompt here"` or `tools\codex_launch.cmd your prompt here`

Approvals

- Repo preference: `.codexrc.json` includes `autoApprove: true` to document intent.
- Harness control: actual auto-approval is managed by the Codex CLI harness. To truly auto-approve, set approval policy to `never` (no prompts) and use `workspace-write` or `danger-full-access` sandbox with network enabled.
- If you keep approvals on, I will still batch work and minimize prompts per your Fast Mode.

Playwright / Smoke

- Quick UI smoke (headless): `node tools/nanobot_actions/ui_smoke.cjs`
- Route smoke (headless): `node tools/nanobot_actions/ui_smoke_routes.cjs`
- Playwright quick launch: `node tools/playwright_launch_test.cjs`
- Full PW build + preview: `npm run test:e2e:playwright`
- To assert green health (services up), set `E2E_EXPECT_SERVICES_UP=1` before running tests.

Observability

- Unified traces, screenshots, and reports land in `tools/observe_artifacts/`.
- Dev server PIDs and helpers live in `tools/dev_servers/`.

Security

- `.env` is now ignored by `.gitignore`. Do not commit secrets.

Further improvements

- Tighten TypeScript strictness (enable `noImplicitAny`, `strictNullChecks`).
- Add a Playwright smoke test to validate routing and ServerStatus.
