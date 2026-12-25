# Step 6 — Core Hooks (Timer, Visibility, Haptics, Wake Lock, Back Button, Breath Cycle)

**Status:** PASSED

## Hooks Created
- [useTimer.ts](file:///d:/Moss/src/hooks/useTimer.ts): Timestamp-driven (`targetEndMs` / `startedAtMs`) timer using `timerMath.ts`. Supports `timer` (`5/15/25/45/60m` + custom), `starter` (`2m`), `urge` (`90s`), `mvd` (`3m`), and `stopwatch`. Exposes `start`, `pause`, `resume`, `finishEarly` (returns `{ elapsedMinutes, plannedMinutes, mode, isPartial }`), `reset`, `syncNow`, `progress`, `remainingSeconds`, `elapsedSeconds`, `elapsedMinutes`, `status`, `isRunning`, `isPaused`, `isComplete`. Runs `250ms` interval only while running, deduplicates unchanged snapshots, clears cleanly on unmount.
- [useVisibilityGuard.ts](file:///d:/Moss/src/hooks/useVisibilityGuard.ts): Web Page Visibility API tracker setting `leftWhileRunning` -> `showReturnNudge = true` when returning during active focus, plus `dismissReturnNudge()`. Includes `setAppStateBridge()` / `resetAppStateBridge()` slot for Step 14 `@capacitor/app`.
- [useHaptics.ts](file:///d:/Moss/src/hooks/useHaptics.ts): `pulse('inhale' | 'hold' | 'exhale' | 'soft')` with gentle `navigator.vibrate` Web fallback and silent fail. Includes `setHapticsBridge()` / `resetHapticsBridge()` slot for Step 14 `@capacitor/haptics`.
- [useWakeLock.ts](file:///d:/Moss/src/hooks/useWakeLock.ts): `navigator.wakeLock.request('screen')` wrapper with visibility re-acquire, pending-promise race guard, and silent fallback. Includes `setWakeLockBridge()` / `resetWakeLockBridge()` slot for Step 14 `@capacitor-community/keep-awake`.
- [useBackButton.ts](file:///d:/Moss/src/hooks/useBackButton.ts): LIFO handler stack (`pushBackHandler`, `dispatchBackButton`, `clearBackHandlers`) + ref-stabilized `useBackButton(handler, enabled)` hook. Includes `setBackButtonBridge()` / `resetBackButtonBridge()` slot for Step 14 `@capacitor/app` `backButton`.
- [useBreathCycle.ts](file:///d:/Moss/src/hooks/useBreathCycle.ts): Timestamp-driven engine reading `BREATH_PATTERNS` for `calm` (`4s In -> 4s Hold -> 4s Out`) and `stress` (`2s In -> 1s Top up -> 6s Out`), with deduplicated `onPhaseChange` callback for chime/haptics.

## Tests Added
- [hooks.test.ts](file:///d:/Moss/src/__tests__/hooks.test.ts): 9 tests covering `useTimer` (start/pause/resume, sleep jump + single completion callback, `finishEarly()` partial credit, `starter`/`urge`/`mvd`/`stopwatch`, unmount interval cleanup), `useBreathCycle` (`calm` 4-4-4 & `stress` 2-1-6 exact timings + deduplicated `onPhaseChange`), and `useBackButton` (LIFO ordering, `false` passthrough, ref stability, bridge slot attach/detach).

## Capacitor Bridge Slots Ready for Step 14 (Zero Capacitor Packages Installed)
- `setAppStateBridge()` / `resetAppStateBridge()` -> `@capacitor/app` (`appStateChange`)
- `setBackButtonBridge()` / `resetBackButtonBridge()` -> `@capacitor/app` (`backButton`)
- `setHapticsBridge()` / `resetHapticsBridge()` -> `@capacitor/haptics`
- `setWakeLockBridge()` / `resetWakeLockBridge()` -> `@capacitor-community/keep-awake`

## Quality Gate
- `npx tsc --noEmit`: exit `0`
- `npx vitest run`: exit `0` — 5 files passed, 45 tests passed (`547ms` tests, `9.52s` total)
- `npm run build`: exit `0` — `dist/assets/index-BibeYqVT.js` (`152.22 kB`, gzip `48.88 kB`), `dist/assets/index-3u4yx95A.css` (`17.59 kB`, gzip `4.60 kB`)
