# Prompt 6 — Core Hooks (Timer, Visibility, Haptics, Wake Lock, Back Button)

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 5 passed  
**Goal:** Build all reusable, platform-safe React hooks that run smoothly on both Web preview and Android Capacitor `.apk`.

## Read First
- `d:\Moss\features.md` (Sections 1, 2, 4, 8)
- `d:\Moss\steps.md` (Step 6)
- `src/utils/timerMath.ts`
- Skill: `vercel-react-best-practices`

## Tasks
1. `src/hooks/useTimer.ts`:
   - Uses `timerMath.ts` + `targetEndMs` timestamp so sleeping/locking phone never drifts.
   - Supports `timer` (`5/15/25/45/60m` + custom), `starter` (`2m`), `urge` (`90s`), `mvd` (`3m`), and `stopwatch`.
   - Exposes `start`, `pause`, `resume`, `finishEarly` (returns actual elapsed minutes for *"Good enough"* credit!), `reset`, `progress` (`0..1`), `remainingSeconds`, `elapsedSeconds`, `status`.
   - Updates on clean interval (`250ms`–`500ms`) only when running; clears cleanly on unmount.
2. `src/hooks/useVisibilityGuard.ts`:
   - Detects leaving & returning via Web Page Visibility API (and exposes clean callback hook ready for Capacitor `@capacitor/app` plug-in in Step 14).
   - Tracks `leftWhileRunning` -> sets `showReturnNudge = true` when user comes back during active focus.
3. `src/hooks/useHaptics.ts`:
   - Safe wrapper: gentle `pulse('inhale' | 'hold' | 'exhale' | 'soft')` using `navigator.vibrate` fallback on Web and Capacitor Haptics adapter slot for Step 14.
4. `src/hooks/useWakeLock.ts`:
   - Requests browser `navigator.wakeLock` when running; fails silently if unsupported; exposes Capacitor KeepAwake hook slot for Step 14.
5. `src/hooks/useBackButton.ts`:
   - Clean stack/callback registry for Android hardware back button (closes open modal/sheet first, prevents accidental exit during active focus).
6. `src/hooks/useBreathCycle.ts`:
   - Drives exact timings for **Calm 4-4-4** (`In 4s -> Hold 4s -> Out 4s`) and **Quick Stress Breath** (`In 2s -> Top up 1s -> Out 6s`) + calls optional cue callback on phase change.

## Do NOT Do
- Do NOT install Capacitor native packages yet (Wait for Step 14).
- Do NOT cause unnecessary global re-renders every second (keep timer tick scoped locally).

## Quality Gate
- `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all pass with 0 errors.

## Stop & Report
List all hooks created and note Capacitor plug-in slots ready for Step 14, then stop. Wait for **"use prompt 7"**.
