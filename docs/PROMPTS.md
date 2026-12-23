# What to type in Antigravity

| Type | When |
|---|---|
| `/status` | Beginning of any session |
| `/start-phase` | Build the current phase (reply `go` after the plan) |
| `/verify-phase` | Re-check the work |
| `/approve-phase` | After your own manual checks pass |
| `/fix <what is wrong>` | Something is broken |

Normal cycle: `/start-phase` → `go` → `/verify-phase` → you test → `/approve-phase`

Tip: use a new conversation for each phase. The progress files carry the context.
