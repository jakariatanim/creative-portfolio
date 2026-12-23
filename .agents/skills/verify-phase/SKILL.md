---
name: verify-phase
description: Check the current phase against its requirements and report. Use when the user types /verify-phase or a phase's tasks are finished.
---

1. Review each task of the current phase against `docs/PHASES.md` and `docs/PLAN.md`. Open the code and run the app; do not trust the recorded evidence.
2. For anything missing or wrong, run `node scripts/progress.mjs reopen <ID>`, fix it, and record it again.
3. Run `node scripts/progress.mjs verify <N>`.
4. For UI phases, check 390x844 and 1440x900 in the browser.
5. Report: PASS or FAIL, what was tested, what was not tested, and the "You check" list for this phase. Do not approve.
