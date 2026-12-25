# Prompt 8 — Screen 1: Arrive & Setup

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 7 passed  
**Goal:** Build the warm, zero-friction **Arrive & Setup** screen matching `oswald_moss_3d_8k` Screen 01 so starting takes just one calm tap.

## Read First
- `d:\Moss\features.md` (Section 1: Easy Starting)
- `d:\Moss\ui.md` (Section 7 Screen 01)
- Reference board: `oswald_moss_3d_8k_1798206998432.jpg`

## Simple Copy Rule
Use warm, tiny sentences only:
- Subtitle: `"help oswald clear the fog"`
- Energy pills: `"Very foggy"`, `"A little"`, `"Clear"`
- Task placeholder: `"One small step..."`
- Toggle: `"This felt hard to start"`
- Buttons: `"Start Focus"`, `"2m quick start"`, `"30s arrive breath"`

## Tasks
1. Create `src/components/ArriveSetup.tsx`:
   - Top header: `BowlerLogo` + `oswald · focus` + subtitle + Bright/Dark toggle button (`>= 44px` tap target).
   - Rounded soft **Oswald setup diorama** (`SceneCanvas`, `variant="setup"`, gentle fog clearing preview).
   - Optional 1-tap **Fog Energy Check** pills (`Very foggy → 5m`, `A little → 15m`, `Clear → 25m`).
   - Clean tactile **circular radial dial** showing selected time (`tabular-nums`, e.g., `25:00`) with smooth subtle SVG progress ring.
   - Rounded preset chips: `15`, `25`, `45`, `60` + `Custom` (tiny calm number input sheet/inline stepper) + `∞` (Stopwatch).
   - Single-line **One Thing Only** input pre-filled with `lastNextStep` if saved (with tiny clear `×` button).
   - Calm toggle switch: `"This felt hard to start"` (feeds *"I did it anyway"* list!).
   - Full-width rounded sage pill: `Start Focus`.
   - Two quiet links underneath: `2m quick start` · `30s arrive breath`.
2. Ensure clean spacing on `360px–430px` phone widths with safe-area padding and room for the bottom floating pill nav.

## Do NOT Do
- Do NOT show big todo lists, folders, or overdue tasks here.
- Do NOT block starting if the user leaves the task input blank.

## Quality Gate
- Every preset, energy pill, custom input, `2m` button, `30s` breath link, and theme toggle works properly.
- `npx tsc --noEmit` and `npm run build` pass cleanly.

## Stop & Report
Summarize interactions built and build status, then stop. Wait for **"use prompt 9"**.
