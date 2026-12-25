# Prompt 7 — Visual Assets & Fog-to-Clarity Scene Engine

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 6 passed  
**Goal:** Build the signature 3D Oswald × Moss *Morning Meadow* & *Midnight Park* visual scenes with smooth `0% → 100%` fog clearing, sunbeams/lantern glow, and 8 collectible charm visuals.

## Read First
- `d:\Moss\ui.md` (Sections 2, 3, 5, 9)
- Approved reference boards in `C:\Users\Arpik\.gemini\antigravity\brain\60f11f23-bcdd-461e-b928-71a4f398e4d2\` (`oswald_moss_3d_8k_1798206998432.jpg`, `oswald_desktop_01_bright_focus_1798207051956.jpg`, `oswald_desktop_02_dark_focus_1798207106456.jpg`)

## Tasks
1. Create `src/components/OswaldIllustration.tsx`:
   - Clean drop-in image loader for `public/assets/scenes/scene-{variant}-{theme}.webp` (`variant`: `setup | focus | breath`).
   - Built-in **high-craft layered SVG + soft-gradient fallback** (cute chubby matte-blue octopus wearing bowler hat + resting tan dachshund puppy + mossy rounded hills + pine trees + woven picnic blanket + steaming teacup / glowing night lantern + crescent moon!) matching exact palette tokens from `ui.md` so the app looks **gorgeous immediately** even before final `.webp` renders are placed in `public/assets/`.
2. Create `src/components/SceneCanvas.tsx`:
   - Renders the active scene + **GPU-only volumetric fog layers** that slowly part & fade as `progress` moves `0 → 1`.
   - **Bright Mode:** warming golden dawn sunbeams emerging behind Oswald.
   - **Dark Mode:** glowing amber lantern warmth + gently drifting fireflies.
   - Respects `reducedMotion` cleanly (freezes drifting clouds/fireflies, keeps smooth clarity opacity).
3. Create `src/components/CharmIcon.tsx`:
   - Renders all 8 adorable collectible charms (`bowler`, `leaf`, `teacup`, `pup`, `lantern`, `feather`, `sun`, `pebble`) with optional `public/assets/charms/{id}.webp` swap slot + crisp soft-shaded SVG fallbacks.
   - Locked state shows a gentle soft desaturated silhouette (never ugly grey padlocks!).
4. Add `BowlerLogo.tsx` (tiny calm brand mark matching header of all approved boards).

## Do NOT Do
- Do NOT use WebGL or Three.js (keeps APK fast, cool, and `< 10 MB`).
- Do NOT cause layout shift (`CLS = 0`) — enforce clean container aspect ratios.

## Quality Gate
- Verify Bright & Dark renders for `setup`, `focus`, `breath`, and all `8` charms look clean and cohesive.
- `npx tsc --noEmit` and `npm run build` pass with 0 errors.

## Stop & Report
List visual components created and `.webp` drop-in paths, then stop. Wait for **"use prompt 8"**.
