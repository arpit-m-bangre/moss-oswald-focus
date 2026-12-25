# Step 9 — Screen 2: Quiet Focus + Thought Box + Return Guard

**Status:** PASSED

## Files Created
- `src/components/QuietFocus.tsx`
  - Minimal header with mode label (`deep focus`, `just 2 minutes`, `calm stopwatch`, `bad-day minimum`, `ride the urge`) and clickable active sound pill (`soft rain · wind`, `brown noise`, `sound off`, etc.).
  - Full-width `SceneCanvas` (`variant="focus"`, live `progress` `0..1`, `reducedMotion`).
  - Tabular-nums timer (`timer-digits`) with quiet label (`fog clearing · XX%` or `counting up calmly`).
  - Compact Right-Now Anchor pill (`Right now: ___`) when `intention` is non-empty.
  - Whisper line: `stay in the moment — your mind is clearing.`
  - Controls (`>= 44px` tap targets): outline `Pause Focus` / `Resume`, floating `+ Thought` pebble (`C` shortcut ignored in inputs/textareas/selects/contentEditable or with modifiers or `disableShortcuts`), quiet `Finish early` link, optional `90s urge wait` trigger.
- `src/components/ThoughtBoxDrawer.tsx`
  - Accessible rounded bottom sheet (`role="dialog"`, `aria-modal="true"`), backdrop tap, `Esc`, close button, and `useBackButton` registration.
  - Single quick input (`Write it down and hide it...`) + `Hide till end` primary button. Never displays hidden thoughts during active focus.
  - Auto-dismissing confirmation toast (`Saved safely till later.`) on submit.
  - Gentle anti-check cue (`Already saved. You can trust it.`) only when `openCount >= 2 && antiCheckPrompt`.
- `src/components/ReturnGuardOverlay.tsx`
  - Soft frosted modal overlay (`role="dialog"`, `aria-modal="true"`), warm message (`Stay in the moment — your mind is clearing.`), single `Return` pill button, `useBackButton` registration. Zero resets/penalties.
- `src/__tests__/quietFocus.test.tsx` (8 tests)
  - Covers `formatActiveSoundLabel`, mode labels, sound pill, pause/resume, finish early, urge wait, `C` shortcut guards, Thought Box submit/hide/toast/anti-check/dismiss paths, Return Guard dialog & back press, zero harsh red / `#000000`.

## Quality Gate
- `npx tsc --noEmit`: 0 errors
- `npx vitest run`: 8 files passed, 71 tests passed
- `npm run build`: clean (`dist/assets/index-OTP21QS_.css` 24.51 kB, `dist/assets/index-BkEfgG9J.js` 152.22 kB)

## Notes
- Used `ui.md` CSS var tokens only (`rgba(15, 21, 23, ...)` backdrops, zero `#000000`, zero harsh red).
- Step 10 not started.
