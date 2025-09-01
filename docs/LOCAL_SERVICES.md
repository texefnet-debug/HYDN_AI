Local Services (Dev)

- ML service: port 9876
  - Start: `npm run start:ml`
  - Health: `GET http://127.0.0.1:9876/health` → `{ ok: true }`
  - Endpoints: `POST /ml/train`, `POST /ml/analyze`

- Generator server: port 9880
  - Start: `npm run start:generator`
  - Endpoints:
    - `GET /` (status page)
    - `GET /templates`
    - `POST /generate` → `{ ok:true, path, name }`
    - `GET /generated`

- Webhook receiver: port 9980
  - Start: `npm run start:webhook`
  - Endpoints:
    - `POST /` (receives worker notifications)
    - `GET /results` → `{ ok:true, results, failedLogs }`

- Worker:
  - Start loop: `npm run start:worker`
  - Process one and exit: `node tools/auto_worker.cjs --once`
  - Enqueue task: `node tools/enqueue_task.cjs --template sample_campaign.js --name test1`

Smoke tests

- Worker/generator integration: `npm run smoke:worker`
- E2E (preview server): `npm run build && npm run test:e2e`

Web app quick reference

- Dev server: `npm run dev` → opens on http://localhost:8080 (unbuilt, HMR enabled)
- Preview built app: `npm run build && npm run preview` → opens on http://localhost:4173 (serves `dist/`)
- Production-like preview: use your preferred static server to serve `dist/` or run `npm run preview:prod` if available

Config (optional env)

- `GENERATOR_SERVER` (default `http://127.0.0.1:9880`)
- `GENERATOR_WEBHOOK` (default `http://127.0.0.1:9980`)
- `ML_PORT`, `GENERATOR_PORT`, `WEBHOOK_PORT`

