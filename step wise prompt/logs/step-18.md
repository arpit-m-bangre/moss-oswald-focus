# Step 18 — Phase 2: Web Desktop Views (Simple Sanctuary & Bento Workspace)

**Status:** PASSED  
**Date:** 2026-12-25

## What Was Built
1. **Layout mode persistence (`DesktopLayoutMode`):**
   - Added `DesktopLayoutMode = 'sanctuary' | 'bento'` in `src/types.ts` as optional backward-compatible `AppSettings.desktopLayout`.
   - Added `DESKTOP_LAYOUT_MODES` and default `desktopLayout: 'sanctuary'` in `src/constants.ts`.
   - Updated `src/storage/backup.ts` to validate optional `desktopLayout` while keeping legacy backups valid.
2. **Responsive mounting (`src/hooks/useMediaQuery.ts`):**
   - Added lightweight `useMediaQuery('(min-width: 768px)')` hook (defaults to `false` for mobile-first/SSR/JSDOM).
   - Keeps mobile (`< 768px`) Android layout 100% untouched with zero duplicate DOM/SVG trees.
3. **Desktop Top Bar (`src/components/DesktopTopBar.tsx`):**
   - Left: `BowlerLogo` + `oswald · focus`
   - Center: pill tabs (`Focus` · `Sound` · `Moments`)
   - Right: view switcher (`Simple` ↔ `Bento`), Bright/Dark toggle, Settings gear icon (all `>= 44px`).
   - Hidden below `md:` (`hidden md:flex`); `BottomPillNav` gains `md:hidden`.
4. **Quiet Focus Sanctuary (`src/components/DesktopFocusSanctuary.tsx`, Desktop 01/02):**
   - Full-bleed `SceneCanvas` (`setup` / `focus`) with left frosted floating timer card (`68–72px` tabular numerals, presets/custom/stopwatch, intention, Start/Pause/Finish, 30s arrive / 90s urge wait).
   - Bottom-left active sound pill; bottom-right `+ Thought` pebble (`C` shortcut).
5. **Calm Bento Workspace (`src/components/DesktopBentoWorkspace.tsx`, Desktop 03/04):**
   - `max-w-[1240px]` two-column rounded bento grid (60% hero Oswald diorama left + 40% right stacked cards: **Ambient Soundscape** live sliders + mute, **Today's Clarity** minutes + Moss Week dots + goal bar, **Moments & Latest Note** with 8 `CharmIcon` tiles).
6. **Desktop Arrive Breath (`src/components/MindfulBreath.tsx`, Desktop 05) & Moments (`src/components/ClarityDashboard.tsx`):**
   - Desktop breath adds spacious top padding, bottom-left quick sound pill, and bottom-right `Skip breath → Start {defaultMinutes}m` (only one skip button rendered via `isDesktop`).
   - Clarity widens cleanly on `md:` with `md:pt-24` and hides duplicate inner Settings button on desktop.
7. **Keyboard Shortcuts (`src/App.tsx`):**
   - Single guarded listener on `screen === 'focus'` (ignored inside inputs/textareas/selects/contenteditable/modifiers/overlays): `Space` (pause/resume), `C` (open Thought Box), `Esc` (close sheet/modal).

## Tests Added
- `src/__tests__/desktopViews.test.tsx` (4 tests): `DesktopTopBar` controls & callbacks, Simple↔Bento switch & localStorage persistence, `Space`/`C`/`Esc` shortcuts, legacy & valid `desktopLayout` backup validation.

## Quality Gate Results
- `npx tsc --noEmit`: PASS (0 errors)
- `npx vitest run`: PASS (13 test files, 94/94 tests passed)
- `npm run build`: PASS (`dist/assets/index-QUMAGk4O.js` built in 12.61s)
- `npx cap sync android`: PASS (`Sync finished in 0.598s`)
- Headless Playwright/Chrome screenshot check: skipped (`no-browser-cli` in environment; no Playwright/Chrome binary on PATH).

## Do NOT Start Step 19
Stopped after Step 18 report. Waiting for user instruction.
