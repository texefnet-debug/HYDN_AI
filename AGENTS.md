# Repository Guidelines

## Vision & Philosophy
HYDN_AI is more than code — it’s a living agency system. Every contributor is shaping agents that move at 16–32 threads, evolve through the Training Gym, and scale toward business mastery. Pillars (ML, Cash, Meta Engineer, God of Code) carry Golden Logs — perfect DNA for building everything else.

## Project Structure & Module Organization
- `src/`: React + TypeScript app.
  - `components/ui/`: shadcn-ui building blocks.
  - `pages/`: routed views (Gym, Dashboard, etc.).
  - `contexts/`, `hooks/`, `lib/`: shared logic and helpers.
- `services/` & `engines/`: backend-like helpers (agents, ML, automation).
- `tools/`: scripts (page scaffold, vendor patch, Playwright helpers).
- `dist/`: production builds.
- `public/`: static assets.

## Build, Test, and Development Commands
- `npm i` → install deps.
- `npm run dev` → start Vite dev server.
- `npm run build` → production build.
- `npm run preview:prod` → serve dist/ with Express (server.js).
- `node tools/page_scaffold.cjs "Page Name"` → scaffold new page.
- `npm run lint` → run ESLint.

## Coding Style
- TypeScript + React, 2 spaces, no semicolons.
- PascalCase for components, kebab-case for filenames.
- TailwindCSS styling, use `cn(...)` utility.
- Path alias: `@/` for imports.

## Testing
- Playwright scripts live in `tools/`.
- Quick smoke: `node tools/playwright_launch_test.cjs`.
- Add e2e flows for Gym, Dashboard, Agents.

## Commit & PR Rules
- Use Conventional Commits: `feat:`, `fix:`, `docs:`, etc.
- One logical change per commit.
- PRs must pass build + lint. Attach screenshots/GIFs for UI.

## Security
- Secrets in `.env` only. Use `.env.example` for safe defaults.
- Public config uses `VITE_*` variables.
- Never commit `dist/` edits.

## Agent DNA (Contributor Metaphor)
- **ML Monster** → filters knowledge, only stores ≥85% quality.
- **Cash** → referral/affiliate engines.
- **Meta Engineer** → stability, load, digital law.
- **God of Code** → core builder of tools, scripts, agents.
- **Golden Logs** = flawless knowledge sources; expand skill trees in the Training Gym.

## Quickstart
1. Clone → `npm i`.
2. Run dev: `npm run dev`.
3. Add new page with `page_scaffold.cjs`.
4. Send PR with clean commits + tests.

---
Contribute like a Pillar. Every push grows the agency.
