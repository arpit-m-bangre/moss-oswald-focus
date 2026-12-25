# Step 19 Report — Phase 2: Browser Extension (Manifest V3)

**Status:** PASSED  
**Unpacked path:** `d:\Moss\extension\dist\`  
**Permissions:** `["storage", "alarms", "notifications"]` (no `<all_urls>`, no `host_permissions`, no tabs/history scraping)

## Files Created / Updated
- `extension/manifest.json` — MV3 manifest, strict CSP (`script-src 'self'; object-src 'self'`), minimal permissions.
- `extension/icons/icon-{16,48,128}.png` — Generated anti-aliased bowler-hat PNG icons (671 B, 2,921 B, 9,996 B).
- `extension/index.html` — Popup entry, zero inline scripts, zero external CDN URLs.
- `extension/src/shared.ts` — Alarm/storage constants and safe `chrome.*` structural helpers (no `@types/chrome` needed).
- `extension/src/background.ts` — Standalone MV3 service worker handling `oswald-focus-finish` alarm → gentle notification (`"Oswald cleared the fog — write one calm line."`), badge clear, and active timer completion flag.
- `extension/src/main.tsx` — Mounts popup with `setStorageAdapter(chromeStorageAdapter)` and offline bundled Outfit/Nunito fonts + `tokens.css` / `motion.css`.
- `extension/src/extension.css` — Compact `360px` calm UI using design tokens exclusively.
- `extension/src/ExtensionApp.tsx` — Reuses `BowlerLogo`, `useTimer`, `useSoundMixer`, `store.ts`, `backup.ts`, and `constants.ts` for presets (`2m`, `5m`, `15m`, `25m`, `45m`), One-Thing Lock, `targetEndMs`/`chrome.alarms` sync across popup close, Thought Box (`C` shortcut + hide till end), ambient sound mixer (`Soft rain`, `Brown noise`, `Forest wind`), Bright/Dark toggle, and JSON backup export/import (exact Android `.apk` schema).
- `vite.extension.config.ts` — Builds popup to `extension/dist/`, copies `manifest.json` + `icons/`, compiles standalone IIFE `background.js`.
- `package.json` — Added `"build:extension": "vite build --config vite.extension.config.ts"`.

## Verification
- `npx tsc --noEmit`: exit 0 (`TSC: OK`)
- `npx vitest run`: exit 0 (13 files, 94 tests passed)
- `npm run build`: exit 0 (`dist/` web build intact)
- `npm run build:extension`: exit 0 (`extension/dist/` built cleanly)
- `npx cap sync android`: exit 0 (6 Capacitor plugins synced cleanly)
- MV3 CSP check: all required files present, zero inline `<script>`, zero dynamic `import(`, zero external `http://`/`https://` URLs.
