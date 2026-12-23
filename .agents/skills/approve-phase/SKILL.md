---
name: approve-phase
description: Approve a verified phase. Use only when the user types /approve-phase.
---

1. Confirm the user's latest message asks for approval. Otherwise stop.
2. Run `node scripts/progress.mjs approve <N>` for the verified phase. It re-runs the checks.
3. If it passes, commit and tag `phase-<N>`. Do not push unless asked. Do not start the next phase.
