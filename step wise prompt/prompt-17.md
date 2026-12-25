# Prompt 17 — Phase 2: Shared Core Boundary Check

**Phase:** 2 (Web Desktop App + Browser Extension)  
**Depends on:** Phase 1 frozen (Prompt 16 passed)  
**Goal:** Make sure the shared core (`audio/`, `storage/adapter`, `hooks/useTimer`, `types.ts`, `constants.ts`) plugs cleanly into Web Desktop & Chrome/Edge Extension without duplicating logic.

## Read First
- `d:\Moss\features.md` (Phase 2 section)
- `d:\Moss\ui.md` (Section 6: Desktop Web App Layouts)
- Skill: `safe-refactor`

## Tasks
1. Audit imports across `src/audio/`, `src/storage/`, `src/utils/`, and core hooks (`useTimer`, `useBreathCycle`, `useSoundMixer`) to ensure **zero direct Android/Capacitor hard-dependencies** leak into shared pure logic.
2. Add lightweight `chrome.storage.local` adapter stub (`src/storage/chromeAdapter.ts` or ready interface) matching `adapter.ts` without breaking Android/Web builds.
3. Document clean entry points for:
   - Phase 1 Android APK
   - Phase 2 Web Desktop App (`index.html`)
   - Phase 2 Browser Extension (`extension/`)

## Do NOT Do
- Do NOT change any Phase 1 Android behavior or break existing tests.
- Do NOT start building extension UI yet (that is Prompt 19).

## Quality Gate
- `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all pass cleanly.
- Zero regression to Capacitor Android sync.

## Stop & Report
Report boundary audit summary and stop. Wait for **"use prompt 18"**.
