# Prompt 18 — Phase 2: Web Desktop Views (Simple & Side-by-Side Bento)

**Phase:** 2 (Web Desktop App)  
**Depends on:** Prompt 17 passed  
**Goal:** Enable the responsive Web Desktop experience matching approved boards `Desktop 01–05` — **Simple Sanctuary** ↔ **Side-by-Side Bento** toggle in both Bright & Dark modes, plus keyboard shortcuts and gentle Phase 2 extras.

## Read First
- `d:\Moss\ui.md` (Section 6A, 6B, 6C)
- Reference boards:
  - `oswald_desktop_01_bright_focus_1798207051956.jpg`
  - `oswald_desktop_02_dark_focus_1798207106456.jpg`
  - `oswald_desktop_03_bright_bento_1798207165300.jpg`
  - `oswald_desktop_04_dark_bento_1798207302967.jpg`
  - `oswald_desktop_05_breath_compare_1798207244351.jpg`

## Tasks
1. Build desktop navigation bar (`[hat] oswald · focus` left, `Focus · Sound · Moments · Journal` pills center/right, View toggle + Bright/Dark toggle + Settings far right).
2. **Quiet Focus Sanctuary** (`Desktop 01` Bright / `Desktop 02` Dark): full-bleed Oswald diorama with left floating glass timer card + bottom-left sound pill + bottom-right `+ Thought` pebble.
3. **Calm Bento Workspace** (`Desktop 03` Bright / `Desktop 04` Dark): 60% hero Oswald diorama left + 40% stacked right cards (`Ambient Soundscape`, `Today's Clarity`, `Collected Moments & Note`).
4. **Desktop Arrive Breath** (`Desktop 05`): centered spacious glowing bubble scene with quick sound pills and `Skip breath → Start 25m`.
5. Wire calm keyboard shortcuts: `Space` (pause/resume), `C` (catch thought), `Esc` (close sheet/modal).
6. Keep mobile Android layout untouched below `md:` breakpoint!

## Do NOT Do
- Do NOT break Android `.apk` layout or safe areas.
- Do NOT clutter desktop with sidebars, complex menus, or red alerts.

## Quality Gate
- Visual check at `1280×720` and `1440×900` in both Bright & Dark, plus verify mobile `393×852` unchanged!
- `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all pass cleanly.

## Stop & Report
Report desktop views built & screenshot checks, then stop. Wait for **"use prompt 19"**.
