# Step 14 Report — Capacitor Android Integration & Native Assets

**Status:** PASSED (Cloud Build ready — Gradle not executed locally per Option A)

## Installed Capacitor Versions (Pinned to Capacitor 7)
- `@capacitor/core`: `^7.6.11`
- `@capacitor/cli`: `^7.6.11` (devDependency)
- `@capacitor/android`: `^7.6.11`
- `@capacitor/app`: `^7.1.2`
- `@capacitor/haptics`: `^7.0.5`
- `@capacitor/local-notifications`: `^7.0.7`
- `@capacitor-community/keep-awake`: `^7.1.0`
- `@capacitor/status-bar`: `^7.0.6`
- `@capacitor/preferences`: `^7.0.4`

> Chose Capacitor 7 over Capacitor 9 because Capacitor 9 requires Node `>=24`, whereas Capacitor 7 supports Node `>=20`, JDK 21, AGP 8.7.2, and Android SDK 35 reliably in GitHub Actions.

## Exact Android / CI Toolchain Versions (for `.github/workflows/build-apk.yml`)
- **App ID / Name:** `app.oswald.focus` / `Oswald Focus`
- **JDK Required:** **JDK 21** (Temurin 21 recommended for AGP `8.7.2` + Gradle `8.11.1`)
- **Gradle Wrapper:** `gradle-8.11.1-all.zip` (`android/gradle/wrapper/gradle-wrapper.properties`)
- **AGP:** `com.android.tools.build:gradle:8.7.2` (`android/build.gradle`)
- **`minSdkVersion`:** `24` (Android 7.0+)
- **`compileSdkVersion`:** `35`
- **`targetSdkVersion`:** `35`
- **`androidx.core:core-splashscreen`:** `1.0.1`

## Manifest Permissions (`android/app/src/main/AndroidManifest.xml`)
Minimal calm set only (zero location/contacts/camera/storage perms):
- `android.permission.INTERNET`
- `android.permission.POST_NOTIFICATIONS`
- `android.permission.VIBRATE`
- `android.permission.WAKE_LOCK`

## Native Bridges & App Wiring
- Created [capacitor.config.ts](file:///d:/Moss/capacitor.config.ts) (`appId: "app.oswald.focus"`, `appName: "Oswald Focus"`, `webDir: "dist"`, StatusBar `#ECEFE9`/`LIGHT`, LocalNotifications small icon `ic_stat_oswald` / `#5E7E66`).
- Created [capacitorBridges.ts](file:///d:/Moss/src/native/capacitorBridges.ts) (strictly gated on `Capacitor.isNativePlatform()` so Web & Vitest remain unaffected):
  - `setStorageAdapter` → `@capacitor/preferences`
  - `setAppStateBridge` → `@capacitor/app` (`appStateChange`)
  - `setBackButtonBridge` → `@capacitor/app` (`backButton`)
  - `setHapticsBridge` → `@capacitor/haptics`
  - `setWakeLockBridge` → `@capacitor-community/keep-awake`
  - `syncNativeStatusBar(theme)` → `@capacitor/status-bar` (`#ECEFE9` dark icons / `#0F1517` light icons)
  - `scheduleFinishNotification(endMs)` / `cancelFinishNotification()` → `@capacitor/local-notifications` (channel `oswald-calm-finish`, copy: `"Oswald cleared the fog — come write one calm line."`)
- Updated [main.tsx](file:///d:/Moss/src/main.tsx) to invoke `initNativeBridges()` safely once on boot.
- Updated [App.tsx](file:///d:/Moss/src/App.tsx) to sync native status bar on theme change and schedule/cancel finish notifications from active countdown state (`screen === 'focus' && timer.isRunning && timer.mode !== 'stopwatch' && timer.targetEndMs !== null && !pendingMemory`).

## Brand Assets Added (`android/app/src/main/res/`)
- Adaptive launcher icon foreground: `drawable/ic_oswald_foreground.xml` (bowler-hat Oswald on soft sage halo)
- Adaptive launcher background: `values/ic_launcher_background.xml` (`#ECEFE9`)
- Android 12+ splash icon: `drawable/ic_oswald_splash.xml`
- Monochrome notification icon: `drawable/ic_stat_oswald.xml`
- Bright/Dark colors & themes: `values/colors.xml`, `values-night/colors.xml`, `values/styles.xml`, `values-night/styles.xml` (`#ECEFE9` Bright / `#0F1517` Dark, zero harsh white flash in Dark Mode)
- Updated `mipmap-anydpi-v26/ic_launcher.xml` & `ic_launcher_round.xml`

## Quality Gate Results
- `npx tsc --noEmit`: **PASS** (0 errors)
- `npx vitest run`: **PASS** (`11/11` files, `87/87` tests)
- `npm run build`: **PASS** (`dist/` built cleanly with Vite `6.4.6`)
- `npx cap sync android`: **PASS** (`6` Android plugins synced in `0.304s`)
- Local Gradle build: **Skipped intentionally** (Option A — GitHub Actions cloud build)
- No secrets or keystores created or committed.
