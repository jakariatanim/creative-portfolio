---
name: start-phase
description: Plan and build the current project phase. Use only when the user types /start-phase.
---

1. Run `node scripts/progress.mjs status`.
2. If the current phase shows "verified", stop and ask the user to do the manual checks and type /approve-phase.
3. Run `node scripts/progress.mjs start <N>`.
4. Read that phase in `docs/PHASES.md` and the related sections of `docs/PLAN.md`.
5. Show a short plan and list what the user must do by hand. Wait for "go".
6. Build one task at a time. After each, test it, record evidence with `node scripts/progress.mjs task <ID> "..."`, and make a git commit.
7. If blocked (account, key, decision), say exactly what you need and do not mark the task done.
8. When all tasks are recorded, follow the verify-phase skill.
