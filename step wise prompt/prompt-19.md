# Prompt 19 — Phase 2: Browser Extension (Manifest V3)

**Phase:** 2 (Chrome / Edge / Brave Extension)  
**Depends on:** Prompt 18 passed  
**Goal:** Ship a lightweight, ultra-calm **Manifest V3** browser extension reusing Oswald's shared timer, Thought Box (`C`), offline soundscape mixer, and gentle tab-switch nudge.

## Read First
- `d:\Moss\features.md` (Phase 2: Browser Extension)
- `d:\Moss\ui.md` (palette, rounded calm tokens, simple English copy)

## Tasks
1. Create `extension/` MV3 setup (`manifest.json`, popup/side-panel HTML entry, dedicated lean Vite build config) using **minimum required permissions** (`storage`, `alarms`, `notifications`).
2. Reuse shared components & hooks for compact popup / side panel (`360px` wide):
   - Quick timer (`2m`, `5m`, `15m`, `25m`, `45m`) + One-Thing Lock
   - Quick Thought Box (`Save & hide till end`)
   - Quick Sound toggle (`Soft rain`, `Brown noise`, `Forest wind`)
   - Bright (*Morning Meadow*) & Dark (*Midnight Park*) auto-synced theme
   - One-click **Import / Export JSON backup** so user can share memories cleanly with their Android `.apk`!
3. Background service worker using `chrome.alarms` (accurate timer finish even when popup closes!) + gentle soft finish notification: `"Oswald cleared the fog — write one calm line."`
4. Optional gentle tab nudge banner/badge when leaving during focus (*zero harsh blocking or scary red locks!*).

## Do NOT Do
- Do NOT request invasive permissions (`<all_urls>` unless strictly needed and explicitly approved by user, no browsing-history scraping!).
- Do NOT break existing Phase 1 Android build or Phase 2 Web build.

## Quality Gate
- Load unpacked in Chrome/Edge (`chrome://extensions`) with zero MV3 manifest/CSP/service-worker errors.
- Test timer finish while popup closed, Thought Box save, sound toggle, and JSON backup import from phone format.

## Stop & Report
Show unpacked extension build path, permissions used, and verification summary.
