# Prompt 10 — Screen 3: Mindful Breath & 90s Urge Wait

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 9 passed  
**Goal:** Build the calm **Mindful Breath** screen (30s Arrive Breath, Quick Stress Breath, and 90-second Urge Wait) with Oswald's glowing frosted breathing bubble.

## Read First
- `d:\Moss\features.md` (Sections 2 & 4: Breath, Stress Breath, Urge Wait, Bad-Day Minimum)
- `d:\Moss\ui.md` (Section 7 Screen 03, Section 6C)
- Reference boards: `oswald_moss_3d_8k_1798206998432.jpg` & `oswald_desktop_05_breath_compare_1798207244351.jpg`

## Simple Copy Rule
- Breath cues: `"Inhale · 4s"`, `"Hold · 4s"`, `"Exhale · 4s"` (or `"Breathe in"`, `"Tiny top-up"`, `"Long sigh out"`)
- Urge wait header: `"ride the urge"` + `"Wait 90 sec with Oswald — most urges pass."`
- Bad-day button: `"Bad day? Just 3 min"`

## Tasks
1. Create `src/components/MindfulBreath.tsx`:
   - Clean header (`take a breath` / `ride the urge`).
   - Mode toggle pills: `Calm 4-4-4` · `Quick stress`.
   - `SceneCanvas` (`variant="breath"`) framed inside a translucent frosted-glass **breathing bubble** that scales smoothly with `useBreathCycle` (or clean circular progress ring when `reducedMotion` is ON).
   - Clear phase text + subtle cycle dots underneath (`Inhale 4s · Hold 4s · Exhale 4s`).
   - Optional eyes-closed **soft chime & gentle haptic buzz** toggle on each breath change.
   - Clean countdown (`00:30` Arrive, `01:30` Urge Wait, `03:00` Bad-Day Minimum, or `05:00` Break).
   - Warm cream-gold `Resume` / `Start Focus` pill button + quiet `or skip breath` link.
2. When `90s` Urge Wait or `3m` Bad-Day Minimum finishes, trigger gentle completion chime & route cleanly to the 1-line note (unlocks `Feather` / `Pebble` charm!).

## Do NOT Do
- Do NOT use harsh vibration patterns or jarring flashes.
- Do NOT force breathing before a session (always skippable in 1 tap).

## Quality Gate
- Verify exact cycle timing, `Calm 4-4-4` ↔ `Quick stress` switching, `reducedMotion` fallback, and smooth finish flow.
- `npx tsc --noEmit` and `npm run build` pass cleanly.

## Stop & Report
Summarize modes built and build result, then stop. Wait for **"use prompt 11"**.
