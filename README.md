# Oswald · Focus (Moss)

A calm, offline-first focus companion for clearing brain fog, quieting racing thoughts, starting small tasks, remembering what you did, and feeling proud of showing up.

Oswald (a chubby blue octopus in a bowler hat) and his sleepy dachshund pup sit with you in a soft misty meadow (or a cozy night lantern park) while you focus — with zero accounts, zero ads, zero tracking, and zero guilt.

> **Note:** Oswald · Focus is a friendly daily helper, not medical treatment for OCD. If thoughts or urges feel too heavy, talking to a doctor or therapist helps most.

---

## What It Helps With

- **Easy starts:** Pick how foggy you feel (`Very foggy`, `A little foggy`, `Clear`), tap the **2-minute quick start**, or write just **one small step**.
- **Calm down:** 30-second **Arrive Breath** (`4-4-4`), **Quick Stress Breath**, **90-second Urge Wait**, and a fog-to-sun screen that clears as your timer runs.
- **Offline sounds:** Procedural **Soft rain**, **Brown noise**, and **Forest wind** with smooth sliders and a gentle completion chime — works with no internet.
- **Thought Box:** Hide racing thoughts during focus (`C` shortcut on web) and sort them after the session (`Save for later`, max 3, or `Let go`).
- **Gentle return reminder:** Soft nudge when you leave and come back to the app — never wipes progress or flashes red.
- **No-guilt progress:** Weekly **Moss Week** calm days (no red broken streaks), partial minutes still count, an **I did it anyway** list for hard starts, and 8 collectible charms you never lose.
- **Bright & Dark modes:** *Morning Meadow* (bright) and *Midnight Park* (dark), plus a **Less Motion** switch.

---

## Local Development

**Requirements:** Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

### Other Useful Scripts

```bash
npx tsc --noEmit   # TypeScript strict check
npx vitest run     # Run unit & flow tests
npm run build      # Build production bundle into dist/
npm run preview    # Preview the built dist/ bundle locally
```

---

## Android App (`.apk`) Build

### Option 1: Cloud Build via GitHub Actions (Recommended)

This repository includes a ready-to-run workflow at `.github/workflows/build-apk.yml`.

1. Push to `main` or `master` (or run **Build Oswald Focus Android APK** manually from the **Actions** tab).
2. The workflow runs `npx tsc --noEmit`, `npx vitest run`, `npm run build`, `npx cap sync android`, and `./gradlew assembleDebug`.
3. Download the **`oswald-focus-debug-apk`** artifact from the finished workflow run and install `app-debug.apk` on your Android phone (Android 7.0+ / API 24+).

Artifacts are kept for 30 days.

### Option 2: Local Build (Android Studio / Gradle)

**Requirements:** JDK 21 (or 17) and Android Studio / Android SDK Platform 35.

```bash
npm run build
npx cap sync android
```

Then either open `android/` in Android Studio and build/run, or run Gradle directly:

- **Windows (PowerShell):**
  ```powershell
  cd android
  .\gradlew.bat assembleDebug
  ```
- **macOS / Linux:**
  ```bash
  cd android
  chmod +x gradlew
  ./gradlew assembleDebug
  ```

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

For release builds, keep your signing keystore **outside git** (`*.jks` and `*.keystore` are already ignored in `.gitignore`).

---

## Offline Backup & Restore

All sessions, 1-line notes, Thought Box items, charms, and settings live locally on your device. To move or back up your data:

1. Open **Moments** (bottom nav) and tap the **Settings** icon.
2. **Export Backup:** Saves a local JSON file containing your notes, charms, effort vault, Thought Box, and settings.
3. **Restore Backup:** Choose a previously exported JSON file. Invalid or corrupted files are safely rejected without wiping your existing data.

---

## Project Layout

- `src/components/` — Mobile screens (`ArriveSetup`, `QuietFocus`, `MindfulBreath`, `ClarityDashboard`), sheets, scene renderer, and charm icons
- `src/audio/` — Offline procedural Web Audio soundscape (`soundEngine.ts`)
- `src/hooks/` — Timer, breath cycle, visibility guard, haptics, wake lock, sound mixer, and back button hooks
- `src/storage/` — Storage adapter (`Preferences` on Android / `localStorage` on Web), state store, and JSON backup/restore
- `src/native/` — Safe Capacitor bridge helpers
- `src/styles/` — Bright & Dark design tokens (`tokens.css`) and GPU-friendly motion (`motion.css`)
- `android/` — Capacitor 7 Android project (`appId: app.oswald.focus`)
- `public/assets/` — Static visual asset slots

---

## Docs & Phase 2 Next Steps

- [features.md](./features.md) — Full feature scope (Phase 1 vs Phase 2)
- [ui.md](./ui.md) — Design tokens, colors, typography, and screen specs
- [steps.md](./steps.md) — Master step-by-step build plan

**Phase 1 (Android App) is complete and frozen.**

When you are ready to build **Phase 2 — Web Desktop App + Chrome/Edge/Brave Extension (MV3)**, continue with:
- `step wise prompt/prompt-17.md` — Shared Core Boundary Check
- `step wise prompt/prompt-18.md` — Web Desktop Views (*Simple Sanctuary* + *Side-by-Side Bento*)
- `step wise prompt/prompt-19.md` — Chrome / Edge / Brave Extension (Manifest V3)
