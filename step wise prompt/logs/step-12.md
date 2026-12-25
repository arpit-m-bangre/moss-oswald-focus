# Step 12 Log — Clarity, Moments, Settings & Full App Wiring

**Status:** PASSED  
**Date:** 2026-12-25

## Implemented
- **Schema (`dailyGoalMinutes` optional, backward-compatible v1)**
  - `src/types.ts`: added `dailyGoalMinutes?: number` to `AppSettings`.
  - `src/constants.ts`: added `DAILY_GOAL_OPTIONS = [15, 30, 45, 60]`, `DEFAULT_DAILY_GOAL_MINUTES = 45`.
  - `src/storage/backup.ts`: validates optional positive finite `dailyGoalMinutes` in `parseSettings`.
  - `src/storage/store.ts`: persists `dailyGoalMinutes` cleanly in `updateSettings`.
- **`src/components/BottomPillNav.tsx`**: Floating pill nav (`Focus · Sound · Moments`) safely above Android gesture bar (`pb-safe`), hidden during active Focus & Breath.
- **`src/components/ClarityDashboard.tsx`** (`memo`):
  - `today · clarity` header + Settings gear (`>= 44px`).
  - Elevated stats card: `today's focus` minutes, **Moss Week** (`X of 7 days`, 7 calm Mon–Sun dots, zero red broken streaks), sage daily goal progress bar.
  - **Collected moments** shelf: all 8 charms via `CharmIcon`; tap toggles name, status, and unlock description.
  - Tabs:
    - `Notes`: search + tag chips (`All`, `Study`, `Deep Work`, `Reading`, `Mindful Break`) + chronological stream + warm empty state (`Start 2m`).
    - `I did it anyway`: `getEffortVault` sessions (`feltHardToStart`).
    - `Saved thoughts`: kept thoughts with 1-tap `Start 2m` (loads text & starts 2m Focus) and `Let go` (soft fade-out).
- **`src/components/SettingsSheet.tsx`**: Accessible rounded bottom sheet (`role="dialog"`, `aria-modal="true"`, `useBackButton`, `Esc`, backdrop tap) with `Dark mode`, `Less motion`, `Trust my first check`, `Daily calm goal` (`15m/30m/45m/60m`), client-side JSON `Save backup file` download, validated `Restore backup` file picker with friendly status line, and privacy line (`Saved only on your phone. No login, no ads, no tracking.`).
- **`src/components/ArriveSetup.tsx`**: Added optional `onBadDay` quiet link (`Bad day? Just 3 min`).
- **`src/App.tsx`**: Wired complete offline-first app (hydration + auto-persist, `data-theme`, `.reduce-motion`, `<meta name="theme-color">`, `useTimer`, `useSoundMixer`, `useVisibilityGuard`, `useHaptics`, `useWakeLock`, `useBackButton`, synchronous `handleTriageThought` return fix, full Setup/Breath/Focus/Memory/Clarity/Settings/Sound/ThoughtBox/ReturnGuard flow).
- **`src/__tests__/appFlow.test.tsx`**: End-to-end integration tests covering Setup -> Focus (2m elapsed) -> Thought (`C` key) -> Back closes sheet -> Finish Early -> Triage -> Save Note -> Clarity (`Notes`, charm tap, `I did it anyway`, `Saved thoughts`, `Start 2m`) -> Settings (theme/motion/goal/privacy) -> SoundMixerSheet -> invalid/valid Backup Restore -> Bad day 3 min.

## Bug Found & Fixed During Testing
- `handleTriageThought` returned `false` because React 18 defers state updater execution. Updated to call `triageThought(appDataRef.current, ...)` synchronously, sync `appDataRef.current`, and return true `result.applied`.

## Quality Gate
- `npx tsc --noEmit`: 0 errors.
- `npx vitest run`: **11/11 test files, 87/87 tests passed**.
- `npm run build`: succeeded (`dist/assets/index-DNwTvE5C.js` 311.08 kB / 88.70 kB gzip; CSS 28.13 kB / 6.45 kB gzip).
- Static scan: zero `#000000`, zero harsh red, zero `alert()`, zero dead buttons/TODOs.
