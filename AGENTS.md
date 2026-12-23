# Project rules (always apply)

Freelancer portfolio + /admin CMS. The full spec is `docs/PLAN.md` (written in Bengali). It is the source of truth.

## Stack (do not change without asking)
Next.js App Router, TypeScript, Tailwind CSS, Drizzle ORM, libSQL (local file in dev, Turso in prod),
username/password with PBKDF2-SHA256 (>= 600,000 iterations) and HMAC-signed HttpOnly cookies,
Cloudinary signed direct uploads, YouTube Unlisted embeds, Vercel Hobby. No Vercel-only services.

## How to work
1. Before any work, run `node scripts/progress.mjs status` and read the current phase in `docs/PHASES.md`.
2. Work only on the current phase. Never start a later phase.
3. Check the installed version's docs before using a framework API (for Next.js: `node_modules/next/dist/docs/`).
4. After finishing a task, record it with real evidence:
   `node scripts/progress.mjs task <ID> "<command run and result, or file and what it does>"`
5. Never edit `docs/progress.json` or `docs/PROGRESS.md` by hand.
6. Never run `approve` unless the user's own latest message asks for it (e.g. `/approve-phase`).
7. Never weaken, skip or delete a test or a check to make verification pass. Report the failure instead.
8. If the spec is unclear or must change, ask, then log the answer in `docs/DECISIONS.md`.

## Safety
- Never commit or print secrets. `.env*` (except `.env.example`) and `*.db` stay in `.gitignore`.
- Ask before deploying, pushing, or changing any production database.
- Every /api/admin/* route checks the session itself; validate all input with Zod.
- Seed data is clearly fictional. No fake clients or testimonials on the live site.
- UI text is English only.

## Reporting
Reply briefly: what was done, what was checked, what failed, what the user must do by hand.
