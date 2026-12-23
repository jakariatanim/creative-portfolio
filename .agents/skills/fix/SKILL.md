---
name: fix
description: Diagnose and fix a bug the user describes. Use when the user types /fix.
---

1. Reproduce the problem first and say what you saw.
2. Find the cause, make the smallest fix, add a test if practical.
3. If the bug belongs to a finished task, run `node scripts/progress.mjs reopen <ID>`, then record it again after fixing.
4. Show how you confirmed the fix.
