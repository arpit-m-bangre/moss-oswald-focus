# Prompt 0 — Skills, Toolchain & Contract Audit (SUPER IMPORTANT)

**Phase:** 1 (Android App `.apk`)  
**Goal:** Verify all skills, local Android tools, docs alignment, architecture rules, and asset readiness before writing a single line of app code.

## Read First
1. `d:\Moss\features.md`
2. `d:\Moss\ui.md`
3. `d:\Moss\steps.md`
4. Load and read these installed skills (read their `SKILL.md` files):
   - UI & design: `frontend-design`, `no-slop-design`, `ui-ux-pro-max`, `impeccable`
   - React & quality: `vercel-react-best-practices`, `vercel-composition-patterns`, `lean-build`, `web-design-guidelines`, `verify-and-stop`

## Tasks
1. **Skill Audit:** List the key design, React, and QA rules extracted from the skills above. Explicitly note: `ui.md` Bright (*Morning Meadow*) & Dark (*Midnight Park*) 3D Oswald tokens always take priority over any generic skill defaults.
2. **Local Toolchain Check:** Run safe read-only shell checks for:
   - `node -v` (confirm LTS 20+), `npm -v`, `git --version`
   - `java -version` (JDK 17 or 21 needed for Capacitor/Gradle)
   - `ANDROID_HOME` / `ANDROID_SDK_ROOT`, Android Studio install path, `adb --version`, installed SDK platforms & build-tools
   - Connected Android device or emulator (if any)
3. **Docs & Scope Check:** Confirm `features.md`, `ui.md`, and `steps.md` agree on:
   - Phase 1 = Android `.apk` (`minSdkVersion 24` / Android 7.0+ → `targetSdkVersion 35/36`)
   - Phase 2 = Web Desktop App + Chrome/Edge/Brave Extension (MV3)
   - Simple, warm everyday English copy inside the app (no jargon, no guilt, no red broken streaks)
4. **Architecture & Performance Contract:** Lock and confirm:
   - Storage adapter pattern (`@capacitor/preferences` on Android, `localStorage` on Web, `chrome.storage.local` in Phase 2)
   - Timestamp-driven timer math (accurate across phone sleep/background)
   - Budgets: APK `< 10 MB`, zero WebGL/Three.js, zero external MP3s, zero CDN fonts
5. **Asset & Font Plan:** Note how `Outfit` + `Nunito` `.woff2` fonts and 3D Oswald scenes/charms (`.webp` `< 80 KB` or crisp layered fallback SVG/CSS slots in `public/assets/`) will be supplied cleanly offline.

## Do NOT Do
- Do NOT scaffold the project or install npm packages yet.
- Do NOT write app source files yet.
- Do NOT skip missing tool warnings — report them plainly so the user can install JDK/Android Studio if needed.

## Quality Gate
- Complete audit table showing **Installed / Missing / Action Needed** for skills, tools, docs, architecture, and assets.
- Flag any blocker clearly before Step 1.

## Stop & Report
Show a concise audit summary and stop. Wait for **"use prompt 1"**.
