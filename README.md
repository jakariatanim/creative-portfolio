# Creative Portfolio & Admin CMS

A full-stack freelancer portfolio and content management system built with **Next.js App Router (TypeScript)**, **Tailwind CSS**, **Drizzle ORM**, and **libSQL / Turso**.

Every section, service, project case study, tool, link, and visibility toggle on the public site is controllable from `/admin` without touching code, while keeping zero vendor lock-in to any single hosting platform.

## Key Features

- **Public Portfolio (`/`):**
  - High-Contrast Bento design (**Deep Slate `#141b24` Dark default** + **`#e6e6de` Light mode** toggle).
  - Services (`Video Editing` lead, `Graphic Design`, `Meta Marketing`), live portfolio filter & search, `How I Work`, `About & Tools`, `Education & Certifications`, `FAQ`, and `Contact` form.
  - Empty or hidden sections (such as `Client Logos` and `Testimonials`) are automatically omitted.
- **Case Studies (`/work/[slug]`):**
  - `Problem → Solution → Result` layout, client/role/tools/duration metadata, optional Before/After comparison, gallery lightbox modal, and click-to-load **YouTube Unlisted facade** (`youtube-nocookie.com`, `16:9` and `9:16`).
- **Admin CMS (`/admin`):**
  - `PBKDF2-SHA256` (`600,000` iterations, unique salt, `timingSafeEqual`) + HMAC-signed `HttpOnly` cookie with `session_version` invalidation on logout/password change.
  - Full CRUD for all 20 database tables, Zod validation on every route, `Origin` check, DB-backed rate limiting, **Cloudinary signed direct uploads** (SVG blocked), and **Inbox** with spreadsheet-safe CSV export.
- **Contact & SEO:**
  - `POST /api/contact` saves inquiries to the database **before** sending Resend email alerts so no inquiry is ever lost.
  - Dynamic `opengraph-image`, `sitemap.xml`, `robots.txt`, and security headers.

## Architecture

```
Visitor ──▶ Next.js Server Components ──▶ Drizzle ORM ──▶ libSQL (local.db / Turso)
Admin   ──▶ /admin ──▶ /api/admin/* (Session + Zod) ──┘
                         └──▶ POST /api/admin/upload/sign ──▶ Cloudinary (direct)
Contact ──▶ POST /api/contact ──▶ DB (messages) ──▶ Resend API
```

## Local Setup

1. **Clone & install dependencies:**
   ```bash
   git clone https://github.com/jakariatanim/creative-portfolio.git
   cd creative-portfolio
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env.local
   ```
   Set `DATABASE_URL=file:./local.db` and a strong random `SESSION_SECRET` (32+ hex bytes).

3. **Run migrations & seed demo data:**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. **Create your admin user:**
   ```bash
   node scripts/admin-user.mjs your-username "YourStrongPassword123!"
   ```

5. **Start the dev server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` for the public site and `http://localhost:3000/admin/login` for the CMS.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `next typegen` + `tsc --noEmit` |
| `npm test` | Run Node built-in test suite (`node --test`) |
| `npm run build` | Production build |
| `npm run db:migrate` | Apply Drizzle migrations |
| `npm run db:seed` | Seed clearly labelled `Practice / Concept` demo data |
| `node scripts/db-backup.mjs export backups/out.json` | Export all content tables to JSON |
| `node scripts/db-backup.mjs restore backups/out.json` | Restore content tables from JSON |

## Key Technical Decisions

- **Drizzle + libSQL:** Uses a local SQLite file in development and Turso in production with the exact same schema, making VPS migration straightforward.
- **No Vercel-only services:** Avoids Vercel Blob/KV/Cron so `next build && next start` runs identically on any Node host.
- **Signed Cloudinary uploads:** Server only issues short-lived signatures to authenticated admins and blocks SVG uploads.
