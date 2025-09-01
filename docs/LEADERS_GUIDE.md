Leaders Guide — HYDN

Purpose

This short guide explains how to create, elect, and run leader agents who coordinate teams of specialists and make governance decisions.

Leader responsibilities

- Coordinate agent bootcamps and curricula.
- Approve or reject monetization pipelines.
- Assign meta-engineering tasks and triage infra issues.

Quick demo

Run the leader demo locally:

```powershell
node .\tools\run_leader_demo.js
```

Notes

- The current election algorithm is simple. Replace with weighted voting or simulation if needed.
- Leader actions are recorded in Golden Logs for auditing.
- Leaders are just agents with extra permissions — they must still pass policy checks before affecting external systems.
