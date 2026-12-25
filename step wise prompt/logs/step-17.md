# Step 17 Log — Phase 2: Shared Core Boundary Check

**Status:** Completed  
**Date:** 2026-12-25

## 1. Shared Core Import Audit

Audited imports across:
- `src/types.ts`
- `src/constants.ts`
- `src/audio/soundEngine.ts`
- `src/storage/adapter.ts`, `src/storage/backup.ts`, `src/storage/store.ts`
- `src/utils/timerMath.ts`
- `src/hooks/useTimer.ts`, `src/hooks/useBreathCycle.ts`, `src/hooks/useSoundMixer.ts`
- `src/hooks/useVisibilityGuard.ts`, `src/hooks/useHaptics.ts`, `src/hooks/useWakeLock.ts`, `src/hooks/useBackButton.ts`

**Result:** **Zero** `@capacitor/*` or `capacitorBridges` imports leak into any shared core module.
- Only `src/native/capacitorBridges.ts` imports `@capacitor/*` plugins (`core`, `app`, `haptics`, `local-notifications`, `preferences`, `status-bar`, `keep-awake`).
- Device-capability hooks expose clean bridge slots (`setBackButtonBridge`, `setHapticsBridge`, `setAppStateBridge`, `setWakeLockBridge`) with safe Web/no-op fallbacks.
- Storage uses the `StorageAdapter` contract in `src/storage/adapter.ts`.

## 2. Added Chrome Storage Adapter

- Created `src/storage/chromeAdapter.ts` exporting:
  - `ChromeStorageAreaLike` (structural type — no `@types/chrome` required)
  - `createChromeStorageAdapter(area?)`
  - `chromeStorageAdapter`
- Gracefully checks `globalThis.chrome?.storage?.local` and falls back to `localStorageAdapter` when unavailable.
- Added unit tests in `src/__tests__/chromeAdapter.test.ts` covering mock `chrome.storage.local` CRUD, non-string guard, and fallback path.

## 3. Entry Points

| Target | Entry Point | Notes |
|---|---|---|
| **Phase 1 — Android APK** | `src/main.tsx` + `src/native/capacitorBridges.ts` | Calls `initNativeBridges()` which wires `@capacitor/preferences`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor-community/keep-awake`, `@capacitor/status-bar`, and `@capacitor/local-notifications`. Guarded by `Capacitor.isNativePlatform()`. |
| **Phase 2 — Web Desktop App** | `index.html` + `src/App.tsx` | Runs directly in browser with default `localStorageAdapter` and Web API fallbacks (`visibilitychange`, `navigator.vibrate`, Wake Lock API). `initNativeBridges()` and notification helpers are safe no-ops outside Capacitor. |
| **Phase 2 — Browser Extension** | `extension/` *(built in Step 19)* | Will reuse `src/audio/`, `src/storage/store.ts`, `src/storage/chromeAdapter.ts`, `src/utils/timerMath.ts`, `src/types.ts`, `src/constants.ts`, and core hooks via `setStorageAdapter(chromeStorageAdapter)`. |

## 4. Phase 1 Isolation

- No Phase 1 Android behavior changed.
- No extension UI created yet (deferred to Step 19).
