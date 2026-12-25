# Oswald · Focus (Moss) — Master Step-by-Step Build Plan

> **Rule:** One step at a time. Never start Step `N+1` until Step `N`'s **Quality Gate** passes.
> **Locked Order:** **Phase 1** = Android Mobile App (`.apk`) → **Phase 2** = Web Desktop App + Browser Extension (MV3).

---

## Phase 1 — Android Mobile App (`.apk`)

### Step 0 — SUPER IMPORTANT: Skills, Toolchain & Contract Audit
*Nothing gets coded until this foundation is 100% verified.*

- **0.1 Load & inspect the right skills:**
  - Design craft: `frontend-design`, `no-slop-design`, `ui-ux-pro-max`, `impeccable`
  - React & clean architecture: `vercel-react-best-practices`, `vercel-composition-patterns`
  - Discipline & QA: `lean-build`, `web-design-guidelines`, `verify-and-stop`
  - Resolve priority: [ui.md](./ui.md) tokens & approved Oswald 3D boards always override generic defaults.
- **0.2 Local toolchain & Android environment check:**
  - Verify `node` (LTS 20+), `npm`, `git`
  - Verify `java` (JDK 17 or 21 for modern Gradle/Capacitor)
  - Verify Android Studio, `ANDROID_HOME` / SDK Platform 35/36, Build-Tools, and `adb`
  - Check if a real Android phone (USB debugging) or emulator is ready
- **0.3 Docs & scope sanity check:**
  - Confirm [features.md](./features.md) + [ui.md](./ui.md) match with zero contradictions
  - Confirm **Phase 1** excludes desktop-only bloat, accounts, cloud backend, and red broken streaks
- **0.4 Architecture & performance contract:**
  - Storage adapter pattern (`Preferences` on Android / `localStorage` on Web / `chrome.storage.local` in Phase 2)
  - Timestamp-based timer math (survives Android sleep/backgrounding accurately)
  - Budgets: APK `< 10 MB`, zero WebGL/Three.js, zero external MP3s, zero CDN font dependencies
- **0.5 Visual & font asset plan:**
  - Confirm offline `.woff2` font files for `Outfit` & `Nunito`
  - Lock strategy for Oswald 3D scenes & 8 charms (slice/optimize `.webp` `< 80 KB` each from assets or crisp layered fallback SVG/CSS slots in `public/assets/`)
- **Quality Gate:** Written audit summary (installed vs missing tools, exact Capacitor version pinned for Android 7.0+ / API 24+, asset strategy locked, zero blockers left unknown).

---

### Step 1 — Scaffold Project & Folder Structure
- **Do:** Initialize React 18 + Vite + TypeScript + Tailwind CSS inside `d:\Moss`. Add `lucide-react` and Vitest. Create clean structure:
  - `public/assets/` (`scenes/`, `charms/`, `fonts/`)
  - `src/audio/`, `src/components/`, `src/hooks/`, `src/storage/`, `src/styles/`, `src/utils/`
  - `src/types.ts`, `src/constants.ts`
- **Quality Gate:** `npm run build` + `npx tsc --noEmit` succeed with 0 errors; `.woff2` fonts confirmed offline in `dist/`.

### Step 2 — Design Tokens, Themes & Motion Base
- **Do:** Implement `src/styles/` directly from [ui.md](./ui.md):
  - Bright (*Morning Meadow*) & Dark (*Midnight Park*) CSS variables
  - Rounded radii, soft tinted shadows, frosted-glass utilities + lighter tinted fallback for low-GPU Android WebViews
  - `tabular-nums`, sentence-case scale, `>= 12px` minimum label size
  - GPU-only keyframes (`transform` + `opacity` only) for drifting fog, sunbeams, lantern glow, fireflies, breath bubble
  - Full `prefers-reduced-motion` + manual **Less Motion** class support
- **Quality Gate:** Zero harsh red or pure `#000000` tokens; contrast `>= 4.5:1` checked for Bright & Dark foreground/background pairs.

### Step 3 — Core Types, Constants & Offline Storage Engine
- **Do:** Build `src/types.ts`, `src/constants.ts` (presets, energy mappings, 8 charms, rotating body-check cues, calm copy), and `src/storage/` adapter (`store.ts` + `backup.ts`):
  - Sessions, Thought Box items, Collected Charms, Settings, Last Next-Step Bookmark
  - **Moss Week** calculator (calm days shown up this week — never punishes missed days with `0`)
  - *"I did it anyway"* vault selector (sessions marked `feltHardToStart`)
  - Strict JSON Export / Import validator (rejects bad/corrupt files safely without wiping existing data)
- **Quality Gate:** Storage adapter cleanly abstracted behind interface; safe fallbacks when storage is empty or corrupted.

### Step 4 — Pure Logic Unit Tests (Vitest)
- **Do:** Write fast unit tests covering every fragile rule:
  - Drift-free timer remaining calculation across pause/resume & background jumps
  - *"Good enough"* partial session credit (e.g., `11 / 25m` saves properly)
  - Moss Week calculation across week boundaries & missed days (no red zero-reset)
  - Charm unlock idempotency (never duplicates, never loses unlocked charms)
  - Thought Box cap (`max 3` saved for today) + `Let go` removal + repeat-check trust counter
  - JSON backup round-trip & malformed JSON rejection
- **Quality Gate:** `npx vitest run` — 100% pass.

### Step 5 — Offline Web Audio Engine (Hardened for Android WebView)
- **Do:** Build `src/audio/soundEngine.ts`:
  - Live procedural generators: **Soft Rain**, **Brown Noise**, **Forest Wind**, plus soft singing-bowl completion chime
  - Smooth gain ramping (zero click/pop on drag or mute)
  - First-tap `AudioContext` unlock + clean pause/resume on visibility changes + resource cleanup on unmount
- **Quality Gate:** Zero external audio files; slider drag & rapid mute toggles produce zero errors or leaks.

### Step 6 — Core Hooks (Timer, Visibility, Haptics, Wake Lock, Back Button)
- **Do:** Build reusable platform-safe hooks:
  - `useTimer.ts` — timestamp-driven (`targetEndMs`), modes: countdown (`5/15/25/45/60m`, custom), `2m` quick start, `90s` urge wait, stopwatch, partial save
  - `useVisibilityGuard.ts` — Web Page Visibility API + Capacitor `@capacitor/app` ready
  - `useHaptics.ts` — gentle breath transition buzz (no-op gracefully on web)
  - `useWakeLock.ts` — keeps screen awake during active focus (no-op gracefully on web)
  - `useBackButton.ts` — Android hardware back closes top sheet/modal first, or confirms softly during active focus instead of force-closing app
- **Quality Gate:** Simulate tab switch + 5-min clock jump; timer stays exact; hooks build cleanly on web without crashing when Capacitor plugins aren't active.

### Step 7 — Visual Assets & Fog-to-Clarity Scene Engine
- **Do:** Wire `public/assets/` slots + crisp layered fallback scenes (`setup`, `focus`, `breath` in both Bright & Dark) + 8 charm icons. Build `SceneCanvas.tsx`:
  - Live `0% → 100%` fog clearing, morning sunbeam bloom (Bright), glowing lantern + fireflies (Dark)
  - Lazy/preloaded images, fixed aspect ratios (zero layout shift), `alt=""` decorative handling
- **Quality Gate:** Smooth 60fps animation preview in browser DevTools; image payloads small & crisp.

### Step 8 — Screen 1: Arrive & Setup
- **Do:** Build `ArriveSetup.tsx` matching `oswald_moss_3d_8k` Screen 01:
  - Tiny bowler-hat logo + `oswald · focus` + subtitle + sun/moon theme toggle
  - Energy selector (`Very foggy → 5m`, `A little → 15m`, `Clear → 25m`)
  - Circular radial dial + presets (`15 · 25 · 45 · 60 · Custom · ∞`)
  - Single-line **One Thing Only** input (pre-filled from last Next-Step Bookmark!)
  - *"This felt hard to start"* calm toggle
  - Primary `Start Focus` pill + quiet `2m quick start` & `30s arrive breath` links
- **Quality Gate:** One-tap start works immediately even if user leaves input blank.

### Step 9 — Screen 2: Quiet Focus + Thought Box + Return Guard
- **Do:** Build `QuietFocus.tsx`, `ThoughtBoxDrawer.tsx`, `ReturnGuardOverlay.tsx`:
  - Full-width fog-clearing diorama + crisp `tabular-nums` timer + `Right now: ___` anchor
  - Calm status copy (`stay in the moment — your mind is clearing.`)
  - Pause / Resume + *Finish early (counts!)* + quick `+ Thought` pebble (shortcut `C`)
  - Thought Box hides saved thoughts immediately; repeated re-opens trigger optional soft line: *"Already saved. Trust your first check."*
  - Return Guard overlay appears smoothly when returning from background/tab switch
- **Quality Gate:** Leaving & returning triggers gentle overlay without wiping elapsed seconds.

### Step 10 — Screen 3: Mindful Breath & 90-Second Urge Wait
- **Do:** Build `MindfulBreath.tsx`:
  - Oswald beneath sage tree inside glowing 3D glass breathing bubble
  - Mode toggle: **Calm 4-4-4** (`In 4s → Hold 4s → Out 4s`) & **Quick Stress Breath** (`2s in + 1s top-up → 6s out`)
  - Dedicated **90s Urge Wave** mode (*"Wait 90 seconds with Oswald before acting"*)
  - Optional eyes-closed chime + haptic cue; `Resume` / `Skip` / `Bad-Day Minimum (3m)` support
- **Quality Gate:** Breath cycle matches exact timings; reduced-motion replaces scaling with clean progress ring.

### Step 11 — Sound Mixer Sheet + Post-Session Memory & Thought Triage
- **Do:** Build `SoundMixerSheet.tsx` and `MemoryCompleteModal.tsx`:
  - Sound Mixer: 3 thick tactile pill sliders (`Soft rain`, `Brown noise`, `Forest wind`) + master mute + quick mix presets
  - Post-session modal: warm celebration glow, partial-credit reassurance (*"Good enough counts — you showed up."*), 1-line note, tags (`Study`, `Deep Work`, `Reading`, `Mindful Break`), *"Where should I start next time?"* bookmark, newly unlocked charm preview
  - Thought Triage step (if thoughts parked): `Save for later (max 3)` / `Let go` (gentle fade-out)
  - Rotating 20s Body Check chip (*Water · Look far · Drop shoulders · Stretch*)
- **Quality Gate:** Saving a note persists across reload, updates Next-Step Bookmark for the next session, and unlocks eligible charms exactly once.

### Step 12 — Screen 4: Clarity, Moments, Effort Vault & Settings
- **Do:** Build `ClarityDashboard.tsx` & `SettingsSheet.tsx` + floating bottom pill nav (`Focus · Sound · Moments`):
  - Today's calm minutes + **Moss Week** (`4/7 days`, soft dots, zero red X)
  - 8 **Collected Charms** shelf (unlocked = vibrant, locked = gentle silhouette, tooltip explains how to earn)
  - Clean inner tabs: `Notes` (searchable + tag filter) · `I did it anyway` (hard-start list) · `Thought box` (kept max 3)
  - Settings: Bright/Dark toggle, Less Motion, Anti-check trust prompt toggle, Daily soft goal, **Backup Export / Restore** JSON, clear local-only privacy line
- **Quality Gate:** Every button works, empty states feel welcoming & clear, no overflow on `360px` width.

### Step 13 — Visual QA, Accessibility & React Performance Audit
- **Do:** Run `web-design-guidelines` + `vercel-react-best-practices` checks. Inspect real browser screenshots in **both Bright & Dark modes** at `360×800`, `393×852`, and `412×915`. Check:
  - Keyboard input overlap on mobile (Virtual Keyboard Viewport)
  - Touch targets `>= 44px`, visible focus outlines, readable contrast
  - Safe-area top/bottom padding (`env(safe-area-inset-*)`)
  - Zero React re-render storms (timer ticks don't re-render entire dashboard/sound tree!)
  - Vite bundle audit (`npx vite build` chunk sizes)
- **Quality Gate:** Zero console errors, zero horizontal scroll, zero clipped text, crisp screenshots approved.

### Step 14 — Capacitor Android Integration + Native Assets
- **Do:**
  - Install `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/local-notifications`, `@capacitor-community/keep-awake`, `@capacitor/status-bar`
  - Configure `capacitor.config.ts` (`appId`, `appName: "Oswald Focus"`, `webDir: "dist"`)
  - Run `npx cap add android`
  - Set `minSdkVersion 24` (Android 7.0+) and `targetSdkVersion 35/36` (Android 15/16) in `android/variables.gradle`
  - Wire **Adaptive Launcher Icon** (bowler-hat Oswald), **Android 12+ Splash Screen**, status bar colors matching Bright/Dark, notification channel (soft quiet sound), and hardware Back button
  - Wire local notification scheduling on timer start + cancel on pause/stop
  - Run `npm run build && npx cap sync android`
- **Quality Gate:** Zero Gradle/plugin errors; `android/` opens cleanly in Android Studio.

### Step 15 — Build, Shrink & Verify Android `.apk`
- **Do:**
  - Build **Debug APK** (`./gradlew assembleDebug`) + test on phone/emulator
  - Enable safe R8 shrinking / resource cleanup for **Release APK** signing config *(keystore kept safely outside git)*
  - Run **Real-Device Acceptance Checklist**:
    - [ ] Airplane mode / offline launch & sound mixer works
    - [ ] Screen lock for 2+ min keeps accurate countdown & sends soft finish notification
    - [ ] Switching apps triggers gentle Return Guard overlay on return
    - [ ] Eyes-closed breath haptics feel gentle & timed accurately
    - [ ] Hardware Back button closes sheets cleanly, never abruptly kills active session
    - [ ] Bright ↔ Dark mode + status bar + safe areas look crisp on punch-hole phone
    - [ ] JSON Export & Restore brings back notes, charms, and settings cleanly
    - [ ] APK size verified (`< 10 MB` target)
- **Quality Gate:** Verified installable `.apk` produced + exact build & backup instructions documented.

### Step 16 — Phase 1 Freeze & Clean Handoff
- **Do:** Run `verify-and-stop` final sweep (clean git status, `npm run build`, `npx vitest run`, update `README.md` with build/signing steps & Phase 2 entry points).
- **Quality Gate:** Phase 1 shipped cleanly with zero stray debug logs or broken files.

---

## Phase 2 — Web Desktop App & Browser Extension *(After APK Feels Great)*

### Step 17 — Shared Core Boundary Check
- **Do:** Confirm platform-agnostic UI/logic (`audio/`, `storage/adapter`, `hooks/useTimer`, `types.ts`) cleanly accepts Web & Extension adapters without duplicating business logic.

### Step 18 — Web Desktop Views (*Simple Sanctuary* + *Side-by-Side Bento*)
- **Do:** Build responsive desktop views matching approved boards `Desktop 01–05` (Bright & Dark toggle + View switcher + keyboard shortcuts `Space` pause/resume, `C` catch thought, `Esc` close sheet) + optional Phase 2 extras (voice typing, 3 loose routine windows, habit cue, soft interval bell, weekly summary card).
- **Quality Gate:** Desktop screenshots verified at `1280×720` and `1440×900` in Bright & Dark.

### Step 19 — Chrome / Edge / Brave Extension (Manifest V3)
- **Do:** Add `extension/` MV3 build wrapping compact Timer + Thought Box (`C`) + sound toggle + `chrome.storage.local` adapter + gentle tab-switch reminder + optional JSON import from phone backup.
- **Quality Gate:** Loads unpacked cleanly in Chrome/Edge with zero MV3 CSP/service-worker errors.
