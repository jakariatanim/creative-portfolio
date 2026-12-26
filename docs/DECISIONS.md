# Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-23 | Stack and hosting as in PLAN §0 | Final choice by owner |
| 2026-12-23 | Design direction: **High-Contrast Bento (Deep Slate Blue)** — default theme is Dark (`#141b24`) with Light toggle (`#e6e6de`) | Selected by owner from `docs/design/portfolio_design_previews.html` (Demo #4) |
| 2026-12-23 | Cloudinary uses **Signed direct upload** mode (`creative-portfolio/images`, `creative-portfolio/cv`, `creative-portfolio/logos`) with PDF delivery enabled | Keeps upload restricted to authenticated admins per PLAN §6; separates assets from other projects |
| 2026-12-26 | Admin CMS upgraded to a **3-panel Visual Section Editor** (Section Menu + Click-to-Edit Live Preview Canvas + Right Inspector Panel) | Better owner UX while keeping fixed responsive layout (no freeform drag-and-drop page builder per PLAN §9) |

## Selected Design Tokens (Phase 0.2)

- **Direction:** High-Contrast Bento (Demo #4, Deep Slate default)
- **Default Theme:** Dark (Deep Slate Blue)
- **Typography:** Display `Space Grotesk` (500–700, tracking `-0.03em`) + Body `Inter` (400–700)
- **Shape & Spacing:** Card radius `16px`–`22px`, button radius `10px`, border width `2px`, hard shadow (`4px 4px 0`), container max-width `1120px`, section vertical padding `44px`–`56px`, responsive from `360px` to `1440px+`

### Dark Mode (Default — Deep Slate)
| Token | Value |
|---|---|
| `--bg` | `#141b24` |
| `--surface` | `#1c2633` |
| `--surface-2` | `#243040` |
| `--border` | `#334155` |
| `--fg` (text) | `#f4f7fa` |
| `--muted` | `#a9b6c7` |
| `--accent` | `#2dd4bf` |
| `--accent-fg` | `#0b1117` |
| `--badge-bg` | `#fde047` |
| `--badge-fg` | `#111111` |

### Light Mode
| Token | Value |
|---|---|
| `--bg` | `#e6e6de` |
| `--surface` | `#ffffff` |
| `--surface-2` | `#dadad0` |
| `--border` | `#111111` |
| `--fg` (text) | `#111111` |
| `--muted` | `#404040` |
| `--accent` | `#0f766e` |
| `--accent-fg` | `#ffffff` |
| `--badge-bg` | `#fde047` |
| `--badge-fg` | `#111111` |
