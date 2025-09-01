Speed Layer — HYDN Simulation

Purpose

Demonstrate micro-train / sub-frame cycles (the "speed layer") locally and record metrics to Golden Logs.

Run locally

```powershell
node .\tools\speed_layer_simulator.js --interval=50 --count=200
```

Notes

- `interval` controls the simulated cycle time (ms). Shorter intervals simulate faster micro-cycles.
- The simulator writes JSON entries to Golden Logs which you can view in the System Logs UI.
- This is a synthetic demo for developer understanding; do not use it to bypass external rate limits.

Next

- Hook the simulator into a lightweight test harness that feeds small training updates into `services/ml_service.js`.
- Add a visualization panel that renders speed-layer throughput in real-time.
