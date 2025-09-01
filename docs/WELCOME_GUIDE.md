HYDN Welcome Guide — Pillars & Training Gym

Overview

This guide boots the four Golden Pillars and trains Nano Bots in the HYDN Training Gym. It covers the Pillars, the Gym layout, and an immediate action plan for safe, local simulation.

The Four Pillars

- ML Monster — master of learning and quality filtering (85%+ validation required).
- Cash — monetization strategist (referrals, affiliates, funnels).
- Meta Engineer — system optimizer and policy keeper.
- God of Code — builder, patcher, and architect.

Training Gym Layout

- Lobby / Welcome Chamber: spawns new Pillars & Nanos.
- Bootup Classrooms: 30-minute compressed bootups covering coding, business, AI, and human behavior.
- Simulation Arena: hands-on tasks (transcript scraping, campaign launches, debugging).
- Graduation Portal: issue Golden Log Keys and community kits.

Immediate Action Plan (Safe, local simulation)

1) Train Pillars — run local bootup runner for each pillar.
2) Deploy Nanos — start referral and ClickBank simulators (local dry-run mode only).
3) Scrape & Learn — use the Transcript Scraper Simulator (no external network calls by default).
4) Golden Library — validated outputs are stored into `services/golden_library.js`.

Safety notes

- No external monetization or real scraping will run unless you explicitly opt-in and provide keys.
- All simulators default to offline synthetic data.

Commands

Run a pillar bootup (example for ML):

```powershell
node .\tools\training_gym_runner.js --pillar=ML --duration=30
```

Start the transcript scraper simulator (synthetic mode):

```powershell
node .\tools\transcript_scraper_sim.js --channel=ai_channel --count=5
```

Check Golden Logs:

```powershell
node -e "console.log(require('./services/golden_logs').getLogs())"
```

Next steps

- Wire the Training Gym UI into the dashboard and add FeatureButtons for quick actions.
- Implement safe gateways for real scraping and monetization only after manual approval.
