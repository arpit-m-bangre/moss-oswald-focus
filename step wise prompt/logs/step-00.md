# Step 0 Audit Report — Oswald · Focus (Moss)

**Date:** 2026-12-25  
**Mode:** Read-only audit (`prompt-00.md`). No scaffold, no `npm install`, no app source files written.  
**Result:** **STATUS: PASSED** (ready for Steps 1–13; JDK 17/21 & Android SDK needed only at Steps 14–15).

---

## 1. Master Audit Table — Installed / Missing / Action Needed

| Category | Item | Status | Observed Value / Detail | Action Needed |
|---|---|---|---|---|
| **Toolchain (Steps 1–13)** | `node` | Installed | `v24.13.1` (`C:\Program Files\nodejs\node.exe`) | None (exceeds LTS 20+) |
| | `npm` / `npx` | Installed | `11.8.0` | None |
| | `git` | Installed | `2.52.0.windows.1` (workspace not initialized as git repo yet) | Optional: `git init` in Step 1 or Step 16 |
| | `python` | Installed | `C:\Program Files\Python314\python.exe` | None |
| | Disk space (`D:`) | OK | `127.49 GB` free (`97.12 GB` used); `C:` has `32.24 GB` free | None |
| **Android Toolchain (Steps 14–15 only)** | `adb` | Installed | `37.0.1-15733141` (`D:\platform-tools\adb.exe`) | None |
| | Connected Android device | Missing | `adb devices -l` → empty list | Connect USB-debugging phone or create emulator at Step 15 |
| | `java` / `javac` | ⚠️ Incompatible | `jdk-25` (`25.0.1+8-LTS-27`, `C:\Program Files\Java\jdk-25`) | Install **JDK 17 or 21** (e.g., Eclipse Temurin 21) & set `JAVA_HOME` before Step 14 |
| | `JAVA_HOME` | Missing | `<unset>` | Point to JDK 17/21 before Step 14 |
| | `ANDROID_HOME` / `ANDROID_SDK_ROOT` | Missing | `<unset>` | Install Android Studio / SDK Command-line Tools (Platform 35/36, Build-Tools) & set `ANDROID_HOME` before Step 14 |
| | Android Studio / SDK paths | Missing | Checked `AppData\Local\Android\Sdk`, `Program Files\Android\Android Studio`, `Program Files (x86)\Android\android-sdk`, `C:\Android`, `D:\Android` — none exist | Install before Step 14 (or use cloud CI) |
| | `gradle` / `sdkmanager` | Missing | Not on PATH | Provided via Android SDK / Capacitor Gradle wrapper (`gradlew`) at Step 14 |
| **Skills (9/9 loaded)** | `frontend-design`, `no-slop-design`, `ui-ux-pro-max`, `impeccable` | Installed | All 4 `SKILL.md` files read | Apply with **`ui.md` precedence rule** |
| | `vercel-react-best-practices`, `vercel-composition-patterns`, `lean-build`, `web-design-guidelines`, `verify-and-stop` | Installed | All 5 `SKILL.md` files read | Follow during build & QA |
| **Docs & Scope** | `features.md` + `ui.md` + `steps.md` | Aligned | Phase 1 = Android `.apk`, Phase 2 = Web Desktop + MV3 Extension; zero contradictions on core rules | Two minor notes logged in §4 below |
| **Reference Boards** | 6 approved Oswald 3D boards | Installed | All 6 present under `C:\Users\Arpik\.gemini\antigravity\brain\60f11f23-bcdd-461e-b928-71a4f398e4d2\` (`oswald_moss_3d_8k_1798206998432.jpg` + `oswald_desktop_01–05_*.jpg`) | Slice/optimize or use CSS/SVG fallbacks in Step 7 |
| **Architecture & Budgets** | Storage adapter, timer math, budgets | Locked | Contract confirmed in §5 | Implement in Steps 1–6 |
| **Assets & Fonts** | `Outfit` + `Nunito` offline `.woff2`, scene/charm slots | Planned | Not bundled yet (pre-scaffold) | Install `@fontsource/outfit` & `@fontsource/nunito` (or local `.woff2`) in Step 1; wire `public/assets/` in Step 7 |

> **Blocker Verdict:** **Zero blockers for Steps 1–13.** Missing Android SDK / `ANDROID_HOME` and JDK 25 incompatibility block **Steps 14–15 only** (native Android build & packaging).

---

## 2. Key Skill Takeaways (Precedence: `ui.md` Always Wins)

> **Override Rule:** `ui.md` Bright (*Morning Meadow*) & Dark (*Midnight Park*) soft-clay 3D Oswald tokens, `Outfit` / `Nunito` typography, and approved boards override generic skill warnings (e.g., `frontend-design` warning against `#F4F1EA` cream or middle-dot meta strings does NOT override `ui.md`'s pinned brief).

- **Design craft (`frontend-design`, `no-slop-design`, `ui-ux-pro-max`, `impeccable`):**
  - Token-only styling (no raw hex/magic sizes scattered in components); separate Bright & Dark palettes.
  - Tactile soft elevation, restrained motion on `transform` + `opacity` only, full `prefers-reduced-motion` + manual **Less Motion** toggle.
  - Plain active-voice everyday copy; empty/error states guide gently without guilt.
  - Touch targets `>= 44×44px`, `>= 8px` spacing, bottom nav `<= 5` items (`Focus · Sound · Moments`), safe-area insets for punch-hole & gesture bar.
- **React & performance (`vercel-react-best-practices`, `vercel-composition-patterns`):**
  - Avoid barrel imports, keep timer ticks isolated so countdown doesn't re-render dashboard/sound tree (`rerender-memo`, `rerender-use-ref-transient-values`, `rerender-split-combined-hooks`).
  - Functional `setState`, lazy `useState` init for storage reads, derived state during render (no sync effects).
  - Use composition / explicit variants instead of boolean prop explosion; compound components where shared context helps.
  - Note: React 18 target in `steps.md` → skip React 19-only rules (`no-forwardref`, `use()`).
  - Animate wrapper `div` rather than SVG nodes; `tabular-nums`; avoid layout shift (fixed aspect ratios).
- **Discipline & QA (`lean-build`, `web-design-guidelines`, `verify-and-stop`):**
  - Strict scope to Phase 1 acceptance; no speculative cloud/backend/account abstractions.
  - Accessibility floor: WCAG `>= 4.5:1` contrast, visible keyboard focus, `aria-label` on icon-only buttons, `alt=""` on decorative art, keyboard + mobile viewport safety.
  - Smallest sufficient proof set per step; stop once Quality Gate passes.

---

## 3. Docs Alignment Check

Confirmed across `features.md`, `ui.md`, and `steps.md`:
- **Phase 1 (Primary):** Android Mobile App (`.apk`), offline-first, `minSdkVersion 24` (Android 7.0+) → `targetSdkVersion 35/36`, 4 core mobile screens (`Arrive & Setup`, `Quiet Focus`, `Mindful Breath / 90s Urge Wait`, `Clarity & Moments`), bottom pill nav (`Focus · Sound · Moments`).
- **Phase 2 (Deferred):** Web Desktop App (*Simple Sanctuary* + *Side-by-Side Bento*) + Chrome/Edge/Brave Extension (MV3).
- **Shared Core Values:** Zero red broken streaks, partial minutes still count, max 3 saved thoughts for today, trust anti-check reminder, no login/ads/tracking, JSON Backup/Restore, Bright (*Morning Meadow*) & Dark (*Midnight Park*), Less Motion toggle, calm warm everyday English.
- **8 Charms match:** Bowler Hat, Leaf (`Moss Leaf`), Teacup, Sleeping Pup, Lantern, Feather, Sun, Pebble.

### Minor Notes Caught (Non-Blocking)
1. **Step 14 plugin list gap:** `prompt-00.md` and `steps.md` Step 0 specify `@capacitor/preferences` for Android storage adapter, while `steps.md` Step 14 install list omits `@capacitor/preferences`. **Action:** Add `@capacitor/preferences` when running Step 14.
2. **Timer presets:** `features.md` lists `5, 15, 25, 45, 60`, custom, Stopwatch. `ui.md` shows `5m` under energy selector (`Very foggy 5m`) and chips `15 · 25 · 45 · 60 · Custom · ∞`. Keep `5m` reachable from both energy pill and custom input (or include `5` cleanly if layout permits without crowding `360px`).
3. **Muted text contrast check (Step 2):** Verify `#64747C` (`--text-muted` Bright) on `#F4F1EA` (`--bg-surface`) and `#96A4A0` (`--text-muted` Dark) on `#141D1B` / frosted glass meet `>= 4.5:1` contrast during Step 2.
4. **Git repo:** `d:\Moss` is not a git repo yet; initialize when starting Step 1 (or confirm user preference).

---

## 4. Architecture, Capacitor & Performance Contract (Locked)

- **Stack:** React 18 + Vite + TypeScript + Tailwind CSS + `lucide-react` + Vitest.
- **Storage Adapter Interface:**
  - Android: `@capacitor/preferences`
  - Web: `localStorage`
  - Phase 2 Extension: `chrome.storage.local`
  - Versioned schema + strict JSON Export/Import validator (never wipes existing data on corrupt import).
- **Timer Math:** Timestamp-driven (`targetEndMs` / `startedAtMs` + paused accumulator) — immune to JS throttling & Android sleep/backgrounding.
- **Performance Budgets:**
  - APK target: `< 10 MB`
  - Zero WebGL / Three.js
  - Zero external MP3s (live procedural Web Audio API: Soft Rain, Brown Noise, Forest Wind, singing-bowl chime)
  - Zero CDN font or asset dependencies (100% offline bundle)
- **Capacitor Version Plan (for Step 14):** Pin a single compatible Capacitor major supporting `minSdkVersion 24` / `targetSdkVersion 35/36` (Capacitor 7 or 8 with JDK 21; verify exact latest stable compatible versions at Step 14 install time). Do not mix major plugin versions.

---

## 5. Offline Asset & `@fontsource` Font Plan

- **Fonts (100% offline `.woff2` in bundle):**
  - Install `@fontsource/outfit` (weights `400, 500, 600`) and `@fontsource/nunito` (weights `400, 500, 600`) via npm in Step 1 — Vite bundles Latin `.woff2` cleanly into `dist/assets/` with zero CDN calls (or copy exact subset `.woff2` files into `public/assets/fonts/`). Verify offline in `dist/` at Step 1 Quality Gate.
  - Keep font subset tight (`latin` only) to protect the `< 10 MB` APK budget.
- **Scene & Charm Artwork (`public/assets/`):**
  - Fixed slots per `ui.md` §9:
    - `scenes/scene-setup-{light,dark}.webp`
    - `scenes/scene-focus-{light,dark}.webp`
    - `scenes/scene-breath-{light,dark}.webp`
    - `charms/{bowler,leaf,teacup,pup,lantern,feather,sun,pebble}.webp`
  - Budget: `.webp` `< 80 KB` each (6 scenes + 8 charms → well under ~1 MB total).
  - Step 7 strategy: Slice/optimize clean assets from approved boards where framing works, and/or provide crisp layered SVG + CSS volumetric fog/sunbeam/lantern fallbacks using exact `ui.md` tokens so every screen ships sharply even before bespoke 3D PNG renders are swapped in.

---

## 6. Workspace Verification (Read-Only Guarantee)
- `d:\Moss` contents unchanged except this report (`d:\Moss\step wise prompt\logs\step-00.md`).
- No `package.json`, `node_modules`, or `src/` created.
- Ready for Step 1 (`prompt-01.md`).
