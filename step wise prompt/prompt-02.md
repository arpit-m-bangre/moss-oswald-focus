# Prompt 2 — Design Tokens, Bright/Dark Themes & Motion Base

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 1 passed  
**Goal:** Build exact *Morning Meadow* (Bright) and *Midnight Park* (Dark) design tokens, frosted-glass utilities, typography scale, and GPU-only fog/breath animations matching `ui.md`.

## Read First
- `d:\Moss\ui.md` (Sections 2, 3, 4, 5)
- Design skills: `ui-ux-pro-max`, `no-slop-design`

## Tasks
1. Create `src/styles/tokens.css` with exact CSS custom properties from `ui.md`:
   - Bright Mode (`:root` / `[data-theme="light"]`): `#ECEFE9`, `#F4F1EA`, glass, `#5E7E66`, `#6C93B0`, `#EBD8A8`, `#C88B56`, `#2B3D4A`, `#64747C`.
   - Dark Mode (`[data-theme="dark"]`): `#0F1517`, `#141D1B`, dark glass, `#8BA88E`, `#E8BE7A`, `#6C93B0`, `#E8ECE6`, `#96A4A0`.
   - Radius scale (`24px`, `18px`, `16px`, `9999px`) and soft tinted elevation shadows.
2. Create `src/styles/motion.css`:
   - GPU-only keyframes (`transform` and `opacity` ONLY — zero animating `filter: blur()` or `box-shadow` every frame on budget phones!).
   - Drifting fog ribbons, gentle sunbeam pulse, warm lantern breathe, soft firefly float, 12s breath bubble (`4s in / 4s hold / 4s out`).
   - Full `@media (prefers-reduced-motion: reduce)` AND manual `.reduce-motion` class override.
3. Add safe-area utility classes (`pt-safe`, `pb-safe`) using `env(safe-area-inset-top/bottom)` and frosted-glass utility with lighter solid-tint fallback (`@supports not (backdrop-filter: blur(1px))`).
4. Set base typography in `src/index.css`: `Outfit` for headings/timers (`tabular-nums`), `Nunito` for body/notes, minimum `12px`, sentence case, visible soft focus-ring styles.
5. Add a quick temporary toggle in `App.tsx` to verify Bright ↔ Dark tokens visually.

## Do NOT Do
- Do NOT include any harsh red (`#ff0000`, `#dc2626`, etc.) or pure `#000000` tokens.
- Do NOT build real screens yet.

## Quality Gate
- Check contrast ratios (`>= 4.5:1`) for primary/muted text on surfaces in both Bright & Dark.
- `npx tsc --noEmit` and `npm run build` pass with 0 errors.

## Stop & Report
Report tokens created, contrast check results, and build status, then stop. Wait for **"use prompt 3"**.
