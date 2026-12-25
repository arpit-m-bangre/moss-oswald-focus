# Prompt 1 — Scaffold Project & Folder Structure

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 0 passed  
**Goal:** Set up a clean React 18 + Vite + TypeScript + Tailwind CSS project inside `d:\Moss` with exact folder layout, `lucide-react`, Vitest, and offline font slots.

## Read First
- `d:\Moss\features.md`
- `d:\Moss\ui.md` (Section 4 typography, Section 9 asset slots)
- `d:\Moss\steps.md` (Step 1)

## Simple Copy Rule
Keep `<title>` and any placeholder text warm, calm, and simple: `Oswald · Focus` — *"Clear the fog, one small step at a time."*

## Tasks
1. Initialize React 18 + Vite + TypeScript + Tailwind CSS inside `d:\Moss` **without overwriting** `features.md`, `ui.md`, `steps.md`, or `step wise prompt\`.
2. Install `lucide-react` and dev deps `vitest`, `@testing-library/react`, `jsdom` (only what is needed).
3. Create exact folder structure:
   - `public/assets/scenes/`
   - `public/assets/charms/`
   - `public/assets/fonts/`
   - `src/audio/`
   - `src/components/`
   - `src/hooks/`
   - `src/storage/`
   - `src/styles/`
   - `src/utils/`
   - `src/types.ts` (minimal placeholder export)
   - `src/constants.ts` (minimal placeholder export)
4. Configure `index.html` with mobile viewport (`viewport-fit=cover` for Android punch-hole/gesture safe areas) and theme-color meta tags matching Bright (`#ECEFE9`) and Dark (`#0F1517`).
5. Bundle `Outfit` and `Nunito` `.woff2` files locally if available (or install `@fontsource/outfit` and `@fontsource/nunito` so Vite bundles them 100% offline with zero CDN calls!).
6. Add clean minimal `App.tsx` shell proving fonts, Tailwind, and icons work.

## Do NOT Do
- Do NOT install Capacitor yet (that happens in Step 14).
- Do NOT build app screens or timer logic yet.
- Do NOT use Google Fonts CDN links (app must work 100% offline).

## Quality Gate
- `npx tsc --noEmit` exits `0`.
- `npm run build` exits `0`.
- Verify `dist/` contains bundled font files and zero external CDN font URLs.

## Stop & Report
List created folders/packages and build result, then stop. Wait for **"use prompt 2"**.
