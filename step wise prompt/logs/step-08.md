# Step 8 — Screen 1: Arrive & Setup

**Status:** PASSED

## Files Created
- `src/components/ArriveSetup.tsx`: Props-driven Screen 01 (`Arrive & Setup`) matching `oswald_moss_3d_8k` Screen 01 using `ui.md` CSS var tokens only.
  - Header: `BowlerLogo` + `oswald · focus` + `"help oswald clear the fog"` + Bright/Dark toggle (`min-h-touch min-w-touch`, `aria-label`, `aria-pressed`).
  - Setup diorama: `SceneCanvas` (`variant="setup"`, gentle fog clearing preview scaled softly by selected energy).
  - Fog Energy Check pills (optional 1-tap toggle): `"Very foggy"` (`5m`), `"A little"` (`15m`), `"Clear"` (`25m`).
  - Circular radial dial: `tabular-nums` clock (`MM:00` or `∞` stopwatch) with SVG gradient progress arc (`useId` + `sanitizeSvgId`), `aria-live="polite"`, and reduced-motion support.
  - Preset chips: `15`, `25`, `45`, `60`, `Custom` (inline stepper/number input clamped `1–180`m with `>= 44px` `-`/`+` targets), and `∞` (Stopwatch).
  - One Thing Only input (`"One small step..."`), pre-filled and synced from `lastNextStep`, with `×` clear button (`min-h-touch min-w-touch`).
  - Accessible hard-start toggle: `"This felt hard to start"` (`role="switch"`, `aria-checked`).
  - Primary pill button: `Start Focus` (starts immediately even when blank).
  - Quiet secondary links: `2m quick start` · `30s arrive breath`.
  - Safe-area top/bottom padding (`360px–430px` friendly, bottom clearance reserved for floating pill nav).
- `src/__tests__/arriveSetup.test.tsx`: 7 unit tests covering copy, zero harsh colors, theme toggle, energy pills, presets/custom clamping/stopwatch, `lastNextStep` pre-fill + sync + clear + blank start, hard-start switch, quick start, and arrive breath callbacks.

## Quality Gate
- `npx tsc --noEmit`: exit 0
- `npx vitest run`: 7/7 files, 63/63 tests passed
- `npm run build`: exit 0 (`dist/assets/index-BVhFBoVp.css` 23.33 kB, gzip 5.70 kB; `dist/assets/index-DXQdxthY.js` 152.22 kB, gzip 48.88 kB)
