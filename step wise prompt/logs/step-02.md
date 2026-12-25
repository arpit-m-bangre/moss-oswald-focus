# Step 2 Report — Design Tokens, Bright/Dark Themes & Motion Base

**Date:** 2026-12-25  
**Scope:** `prompt-02.md` only (no Step 3 work started).  
**Result:** **STATUS: PASSED**

---

## 1. Files Created / Updated

- **Created** [`src/styles/tokens.css`](file:///d:/Moss/src/styles/tokens.css) — Bright (*Morning Meadow*, `:root` / `[data-theme='light']`) and Dark (*Midnight Park*, `[data-theme='dark']` / `.dark`) CSS custom properties, radii (`24px`, `18px`, `16px`, `9999px`), soft tinted elevation shadows (`rgba(43, 61, 74, 0.14)` bright / `rgba(6, 10, 11, 0.5)` dark), glass blur tokens (`14px` / `16px`), soft rgba tints (Android WebView-safe), ambient glow vars, and `Outfit` / `Nunito` font stacks.
- **Created** [`src/styles/motion.css`](file:///d:/Moss/src/styles/motion.css) — 10 GPU-only `@keyframes` (`transform` & `opacity` only): `fog-drift`, `fog-drift-slow`, `sunbeam-bloom`, `lantern-warmth`, `firefly-float`, `breath-cycle` (`12s` = `4s` inhale / `4s` hold / `4s` exhale), `sheet-in`, `sheet-out`, `fade-in`, `fade-out`. Includes `@media (prefers-reduced-motion: reduce)` and manual `.reduce-motion` overrides.
- **Updated** [`src/index.css`](file:///d:/Moss/src/index.css) — Imports `tokens.css` & `motion.css`, sets base `Nunito` body / `Outfit` headings / `.timer-digits` (`tabular-nums`), sentence case, soft `:focus-visible` ring, `.glass-surface` / `.glass-pill` with `@supports not (backdrop-filter: blur(1px))` solid-tint fallback, and safe-area utilities (`.pt-safe`, `.pb-safe`, `.min-h-dvh-safe`).
- **Updated** [`tailwind.config.js`](file:///d:/Moss/tailwind.config.js) — Exposes semantic colors, fonts, radii, shadows, and `touch` (`44px`) min-size tokens mapped directly to CSS vars.
- **Updated** [`src/App.tsx`](file:///d:/Moss/src/App.tsx) — Temporary calm token preview card with Bright ↔ Dark toggle (`data-theme` + `.dark`), Less Motion toggle (`.reduce-motion`), `tabular-nums` `25:00` sample, 3×2 swatch grid, accessible pill button samples, and GPU-only breath orb.

---

## 2. WCAG AA Contrast Tweaks (Documented Deviations from Raw `ui.md` Hexes)

Exact `ui.md` base tokens were preserved wherever accessible; slight same-hue adjustments/companions were added where raw pairs fell below `4.5:1`:

| Token | Raw `ui.md` Result | Shipped Value | Reason |
|---|---|---|---|
| Bright `--text-muted` | `#64747C` → `4.18–4.30:1` (FAIL) | `#55656D` | Darkened slightly (same cool slate-sage hue) → `5.22–5.37:1` PASS |
| Bright `--accent-sage` / `--accent-sage-text` | `#5E7E66` with `#FFFFFF` → `4.51:1` (PASS); on `#F4F1EA` → `4.00:1` (FAIL) | Kept `#5E7E66` + added `--accent-sage-text: #4E6C56` | Used for sage text/icons on light surfaces (`5.02–5.17:1` PASS) |
| Bright `--accent-sky` / `--accent-sky-fill` | `#6C93B0` with `#FFFFFF` → `3.26:1` (FAIL); with `#2B3D4A` → `3.44:1` (FAIL) | Kept `#6C93B0` (decorative) + added `--accent-sky-fill: #486E8B` | Accessible Oswald sky for selected chips/pill labels with `#FFFFFF` (`5.41:1` PASS) |
| Bright `--text-on-tan` | `#2B3D4A` on `#C88B56` → `3.90:1` (FAIL) | `#1E2C36` | Deep slate ink if tan is ever paired with text (`4.96:1` PASS) |
| Dark `--text-on-sage` / `-sky` / `-gold` / `-tan` | `#FFFFFF` on `#8BA88E` → `2.60:1` (FAIL) | `#0F1517` | Soft pine-slate dark ink on all dark-mode accent fills (`5.65–10.59:1` PASS) |
| Dark `--shadow-soft` / `--shadow-pill` | `ui.md` used `rgba(0,0,0,0.45)` | `rgba(6, 10, 11, 0.50)` | Deep slate-tinted shadow without pure `#000000` / `rgb(0,0,0)` |

---

## 3. Programmatic Contrast Verification (30/30 PASS)

Verified by parsing `src/styles/tokens.css` directly via Node:

### Bright Mode (*Morning Meadow*)
| Pair | Foreground | Background | Ratio | Status |
|---|---|---|---|---|
| `text-primary / bg-canvas` | `#2B3D4A` | `#ECEFE9` | `9.68:1` | PASS |
| `text-primary / bg-surface` | `#2B3D4A` | `#F4F1EA` | `9.96:1` | PASS |
| `text-primary / bg-glass (canvas)` | `#2B3D4A` | `#F2F1EA` | `9.92:1` | PASS |
| `text-primary / bg-glass-fallback` | `#2B3D4A` | `#F2F1EC` | `9.93:1` | PASS |
| `text-muted / bg-canvas` | `#55656D` | `#ECEFE9` | `5.22:1` | PASS |
| `text-muted / bg-surface` | `#55656D` | `#F4F1EA` | `5.37:1` | PASS |
| `text-muted / bg-glass (canvas)` | `#55656D` | `#F2F1EA` | `5.35:1` | PASS |
| `text-muted / bg-surface-soft (glass)` | `#55656D` | `#F3F1EA` | `5.36:1` | PASS |
| `text-muted / bg-glass-fallback` | `#55656D` | `#F2F1EC` | `5.35:1` | PASS |
| `text-on-sage / accent-sage` | `#FFFFFF` | `#5E7E66` | `4.51:1` | PASS |
| `accent-sage-text / bg-surface` | `#4E6C56` | `#F4F1EA` | `5.17:1` | PASS |
| `accent-sage-text / bg-canvas` | `#4E6C56` | `#ECEFE9` | `5.02:1` | PASS |
| `text-on-sky / accent-sky-fill` | `#FFFFFF` | `#486E8B` | `5.41:1` | PASS |
| `text-on-gold / accent-gold` | `#2B3D4A` | `#EBD8A8` | `7.98:1` | PASS |
| `text-on-tan / accent-tan` | `#1E2C36` | `#C88B56` | `4.96:1` | PASS |

### Dark Mode (*Midnight Park*)
| Pair | Foreground | Background | Ratio | Status |
|---|---|---|---|---|
| `text-primary / bg-canvas` | `#E8ECE6` | `#0F1517` | `15.41:1` | PASS |
| `text-primary / bg-surface` | `#E8ECE6` | `#141D1B` | `14.39:1` | PASS |
| `text-primary / bg-glass (canvas)` | `#E8ECE6` | `#1B2523` | `13.16:1` | PASS |
| `text-primary / bg-glass (surface)` | `#E8ECE6` | `#1C2724` | `12.87:1` | PASS |
| `text-primary / bg-glass-fallback` | `#E8ECE6` | `#1D2926` | `12.57:1` | PASS |
| `text-muted / bg-canvas` | `#96A4A0` | `#0F1517` | `7.12:1` | PASS |
| `text-muted / bg-surface` | `#96A4A0` | `#141D1B` | `6.64:1` | PASS |
| `text-muted / bg-glass (canvas)` | `#96A4A0` | `#1B2523` | `6.08:1` | PASS |
| `text-muted / bg-glass (surface)` | `#96A4A0` | `#1C2724` | `5.94:1` | PASS |
| `text-muted / bg-glass-fallback` | `#96A4A0` | `#1D2926` | `5.81:1` | PASS |
| `text-on-sage / accent-sage` | `#0F1517` | `#8BA88E` | `7.10:1` | PASS |
| `accent-sage-text / bg-surface` | `#8BA88E` | `#141D1B` | `6.62:1` | PASS |
| `text-on-sky / accent-sky-fill` | `#0F1517` | `#6C93B0` | `5.65:1` | PASS |
| `text-on-gold / accent-gold` | `#0F1517` | `#E8BE7A` | `10.59:1` | PASS |
| `text-on-tan / accent-tan` | `#0F1517` | `#C88B56` | `6.39:1` | PASS |

---

## 4. Quality Gate Results

- **Banned colors & GPU keyframe scan (`src/`):** `0` issues (no harsh reds, no `#000000` / `#000` / `rgba(0,0,0)` in code, all `10` `@keyframes` animate `transform` & `opacity` only).
- **Typecheck (`npx tsc --noEmit`):** Exit `0`.
- **Production build (`npm run build`):** Exit `0` (`dist/assets/index-Co4KBiKd.css` `16.92 kB`, `dist/assets/index-D_i29VcC.js` `151.18 kB`, offline `Outfit` & `Nunito` Latin `.woff2`/`.woff` bundled, built in `9.08s`).
- **Note on Tailwind opacity modifiers:** Avoided `/opacity` syntax on hex CSS vars in `App.tsx`; used explicit `rgba` tint tokens (`--bg-surface-soft`, `--bg-sage-soft`, `--bg-sky-soft`) for full Android 7.0+ (`minSdkVersion 24`) WebView compatibility.
