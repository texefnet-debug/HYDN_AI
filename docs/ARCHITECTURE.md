Architecture Overview

- Frontend: React + Vite + Tailwind + shadcn/ui with route-based code splitting. Typed env access via `src/env.ts`.
- Routing: `src/App.tsx` wires core pages; dynamic routes are derived from `src/pages_manifest.json` and in-session `AddPage` entries.
- Data: Supabase client loaded lazily via `src/lib/supabase.ts` (env only).
- Local services: generator (9880), ML (9876), webhook receiver (9980). Worker polls generator and writes results.
- Observability: webhook exposes `/results`; UI header and TasksAdmin page surface recent results and failed logs.
- Build: Vite with custom Rollup plugin to patch vendor_misc safely during build (no postbuild dist edits).
- CI: Type-check, lint, build, integration smoke, Playwright e2e + axe.

