# Prompt 14 — Capacitor Android Integration & Native Assets

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 13 passed  
**Goal:** Wrap the verified web build with **Capacitor** supporting **Android 7.0+ (API 24) → latest Android 15/16 (API 35/36)**, wire all native plugins, launcher icon, splash screen, and exact background notifications.

## Read First
- `d:\Moss\steps.md` (Step 14)
- `d:\Moss\features.md` (Section 8: Android Native Helpers)
- Prompt 0 toolchain report (JDK & Android SDK paths)

## Tasks
1. Install compatible Capacitor packages:
   - `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`
   - `@capacitor/app` (real Home/app-switch Return Guard + hardware Back button!)
   - `@capacitor/haptics` (eyes-closed breath buzz)
   - `@capacitor/local-notifications` (soft finish alert when phone locked/backgrounded)
   - `@capacitor-community/keep-awake` (keeps screen awake during active focus)
   - `@capacitor/status-bar` (matches Bright `#ECEFE9` / Dark `#0F1517` status bar)
   - `@capacitor/preferences` (native reliable offline storage)
2. Create `capacitor.config.ts` (`appId: "app.oswald.focus"`, `appName: "Oswald Focus"`, `webDir: "dist"`).
3. Run `npx cap add android`.
4. Configure `android/variables.gradle` (`minSdkVersion = 24`, `targetSdkVersion = 35` or latest installed SDK). Check AndroidManifest permissions (keep minimal: notifications, vibrate, wake lock — zero unnecessary scary permissions!).
5. Connect native adapters into existing clean hook slots (`storage/adapter.ts`, `useVisibilityGuard.ts`, `useHaptics.ts`, `useWakeLock.ts`, `useBackButton.ts`, `statusBar` theme sync).
6. Wire **soft local notification**: schedule exact finish notification on timer start, cancel cleanly on pause/stop/finish. Use gentle notification channel copy: `"Oswald cleared the fog — come write one calm line."`
7. Generate/configure **Adaptive Launcher Icon** (bowler-hat Oswald on calm sage/cream) + **Android 12+ Splash Screen** matching Bright/Dark background (no jarring white flash in Dark Mode!).
8. Run `npm run build && npx cap sync android`.

## Do NOT Do
- Do NOT request unnecessary permissions (location, contacts, camera, storage spam).
- Do NOT commit any signing keystore or passwords to git.

## Quality Gate
- `npm run build`, `npx tsc --noEmit`, `npx vitest run`, and `npx cap sync android` all succeed cleanly.
- Android project opens in Android Studio with zero Gradle sync errors.

## Stop & Report
List installed Capacitor versions, configured SDK range, permissions, and sync status, then stop. Wait for **"use prompt 15"**.
