# Phases

Each phase ends with: `verify` passes, you do the manual checks, then you approve.
Task IDs must match `scripts/phases.json`.

## Phase 0: Design and content
- **0.1** Put `portfolio_design_previews.html` in `docs/design/` (or create 4 demos: Executive Clean, Modern Dark Studio, Warm Editorial, High-Contrast Bento).
- **0.2** User picks one design; record it in `docs/DECISIONS.md` with colors, fonts, spacing.
- **0.3** Collect content in `docs/content.md`: bio, 3 services, 6+ projects (real or labelled "Practice / Concept").

You check: the chosen design looks right on your phone.

## Phase 1: Foundation
- **1.1** Scaffold Next.js in a temporary folder, then merge into the root. Do not overwrite `AGENTS.md`, `docs/`, `scripts/`, `.agents/`.
- **1.2** `.gitignore`, `.env.example`, npm scripts: `lint`, `typecheck`, `test`, `build`.
- **1.3** Drizzle schema for every table in PLAN §5, plus migrations.
- **1.4** Seed script with fictional data.
- **1.5** Deploy to Vercel with a Turso database (ask first).

You do: create GitHub, Vercel and Turso accounts; add environment variables. The live page must read from the database.

## Phase 2: Public site
- **2.1** Layout, header, footer, light/dark theme from the chosen design.
- **2.2** Home sections in PLAN §3 order; empty and hidden sections do not render.
- **2.3** Portfolio filter and search.
- **2.4** `/work/[slug]` case studies, modal from gallery, YouTube facade (16:9 and 9:16).
- **2.5** `/privacy`, 404, error page.

You check: phone and desktop, keyboard only, both themes.

## Phase 3: Auth, admin, uploads
- **3.1** Password hashing, admin create/reset script, signed cookie with `session_version`.
- **3.2** Login, logout, password change, rate limit, Origin check.
- **3.3** Admin API from PLAN §5, each route guarded and validated.
- **3.4** Admin screens from PLAN §4.
- **3.5** Cloudinary signed direct upload; save revalidates public pages.
- **3.6** Tests: 401 on every admin route, old cookie rejected after logout, CRUD, validation.

You do: Cloudinary account, enable PDF delivery. Add, edit, hide and delete one item on every screen.

## Phase 4: Contact and SEO
- **4.1** Contact API: save first, then email; honeypot, rate limit, limits.
- **4.2** Admin inbox and CSV export (guard against spreadsheet formula injection).
- **4.3** Metadata, OG image, sitemap, robots.
- **4.4** Tests for the contact flow, including email failure.

You do: Resend/SMTP key. Send a test inquiry from your phone.

## Phase 5: QA and launch
- **5.1** End-to-end run: login, add project, see it public, send inquiry, read it.
- **5.2** Lighthouse mobile 90+ (Performance, SEO, Accessibility); record scores.
- **5.3** Security pass: secrets in git history, headers, dependency audit.
- **5.4** Database export and one restore test.
- **5.5** README with screenshots, setup steps, decisions.

You check: LinkedIn link preview; clone the repo fresh and follow the README.

## Phase 6 (optional): VPS practice
- **6.1** `next build` + `next start` behind a reverse proxy with HTTPS and auto-restart.
- **6.2** Deployment notes in `docs/VPS.md`.
