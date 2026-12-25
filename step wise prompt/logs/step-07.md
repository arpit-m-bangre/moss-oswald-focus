# Step 7 — Visual Assets & Fog-to-Clarity Scene Engine

**Status:** PASSED

## Components Created
- `src/components/assetCache.ts`: Lightweight module-level `.webp` status cache (`useOptionalAsset`, `clearOptionalAssetCache`) and WebView-safe SVG ID sanitizer (`sanitizeSvgId`).
- `src/components/BowlerLogo.tsx`: Miniature 3D-shaded matte slate-blue bowler hat brand mark for Light (`Morning Meadow`) and Dark (`Midnight Park`) headers.
- `src/components/OswaldIllustration.tsx`: Drop-in scene loader checking `public/assets/scenes/scene-{variant}-{theme}.webp` with soft-clay layered SVG diorama fallbacks for `setup`, `focus`, and `breath` in both Bright and Dark modes (matte-blue Oswald, bowler hat, tan dachshund pup, rounded sage pines, woven plaid picnic blanket, steaming ceramic teacup, open book, glowing camp lantern, crescent moon, rounded sage tree, breath stream + veined floating leaf).
- `src/components/SceneCanvas.tsx`: GPU-only (`transform` + `opacity`) volumetric Fog-to-Clarity wrapper with fixed aspect ratio (`CLS = 0`), parting fog banks (`progress` `0 -> 1`), Bright golden dawn sunbeams, Dark amber lantern warmth + drifting fireflies, and strict `reducedMotion` support.
- `src/components/CharmIcon.tsx`: All 8 soft-shaded collectible charm SVGs (`bowler`, `leaf`, `teacup`, `pup`, `lantern`, `feather`, `sun`, `pebble`) with optional `.webp` drop-in slots and gentle desaturated locked silhouettes (zero padlocks).
- `src/__tests__/visualComponents.test.tsx`: 11 unit tests covering unique SVG IDs, `.webp` swap/fallback behavior, `SceneCanvas` clamping and `reducedMotion`, all 8 charms + locked silhouettes, and absence of `#000000` / harsh red.

## Drop-In `.webp` Asset Paths
- Scenes (`public/assets/scenes/`):
  - `public/assets/scenes/scene-setup-light.webp`
  - `public/assets/scenes/scene-setup-dark.webp`
  - `public/assets/scenes/scene-focus-light.webp`
  - `public/assets/scenes/scene-focus-dark.webp`
  - `public/assets/scenes/scene-breath-light.webp`
  - `public/assets/scenes/scene-breath-dark.webp`
- Charms (`public/assets/charms/`):
  - `public/assets/charms/bowler.webp`
  - `public/assets/charms/leaf.webp`
  - `public/assets/charms/teacup.webp`
  - `public/assets/charms/pup.webp`
  - `public/assets/charms/lantern.webp`
  - `public/assets/charms/feather.webp`
  - `public/assets/charms/sun.webp`
  - `public/assets/charms/pebble.webp`

## Constraints & Fixes
- Zero WebGL / Three.js, zero animated `filter: blur()`, zero `#000000`, zero harsh red.
- Fixed duplicate `role="img"` screen-reader announcement between fallback `<svg>` and optional `<img>` in both `OswaldIllustration.tsx` and `CharmIcon.tsx` (`aria-hidden` toggled based on loaded state).

## Quality Gate
- `npx tsc --noEmit`: exit 0
- `npx vitest run`: 6/6 files, 56/56 tests passed
- `npm run build`: exit 0 (`dist/assets/index-Bg4tfd6X.js` 152.22 kB, gzip 48.88 kB)
