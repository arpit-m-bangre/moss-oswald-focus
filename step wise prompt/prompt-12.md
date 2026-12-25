# Prompt 12 — Screen 4: Clarity, Moments, Effort Vault & Settings

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 11 passed  
**Goal:** Build the warm **Clarity & Moments** dashboard, **Settings & Backup** sheet, and connect all screens cleanly via the floating mobile bottom pill nav (`Focus · Sound · Moments`).

## Read First
- `d:\Moss\features.md` (Sections 5, 6, 7)
- `d:\Moss\ui.md` (Section 7 Screen 04, Mobile Floating Bottom Pill Nav)
- Reference board: `oswald_moss_3d_8k_1798206998432.jpg`

## Simple Copy Rule
- Stats labels: `"today's focus"`, `"calm days this week"` (e.g., `4 of 7 days`)
- Tabs: `"Notes"` · `"I did it anyway"` · `"Saved thoughts"`
- Settings labels: `"Dark mode"`, `"Less motion"`, `"Trust my first check"`, `"Daily calm goal"`, `"Save backup file"`, `"Restore backup"`
- Privacy line: `"Saved only on your phone. No login, no ads, no tracking."`

## Tasks
1. Create `src/components/ClarityDashboard.tsx`:
   - Clean `today · clarity` header + Settings gear icon.
   - Elevated soft stats card: today's minutes (`50m`), **Moss Week** (`4 of 7 days` — **7 calm dots, zero red broken streaks!**), gentle sage progress bar toward daily goal.
   - **Collected Moments** shelf: all 8 charms using `CharmIcon` (tap a charm to read its simple unlock line).
   - Inner tab bar:
     - `Notes`: search bar + tag filter chips + clean chronological 1-line note stream (empty state invites first tiny session warmly).
     - `I did it anyway`: displays `feltHardToStart` sessions as confidence proof!
     - `Saved thoughts`: up to 3 kept thoughts with 1-tap `Start 2m` (loads into Setup!) or `Let go`.
2. Create `src/components/SettingsSheet.tsx`:
   - Bright / Dark toggle (*Morning Meadow* / *Midnight Park*)
   - Less Motion toggle
   - Trust prompt toggle (`"Already saved. You can trust it."`)
   - Daily calm goal stepper (`15m`, `30m`, `45m`, `60m`)
   - JSON **Save backup file** (download) + **Restore backup** (file picker using `parseAndValidateBackup` with friendly success/error line!)
   - Short warm privacy note.
3. Wire full app flow inside `src/App.tsx`:
   - Floating bottom pill nav (`Focus · Sound · Moments`) anchored safely above Android gesture bar (`pb-safe`), gently hidden during active Focus & Breath screens.
   - Connect `useBackButton` so Android Back closes sheets/modals first before leaving Focus.
   - Persist everything cleanly via `store.ts`.

## Do NOT Do
- Do NOT show red broken streaks or guilt copy anywhere.
- Do NOT leave any dead button or placeholder alert.

## Quality Gate
- Complete end-to-end flow tested in browser: Setup → Breath → Focus → Catch Thought → Sound Mixer → Finish Early → Memory Note + Triage → Clarity Dashboard → Settings → Backup Export/Restore → Reload persists all data!
- `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all pass cleanly.

## Stop & Report
Report complete end-to-end walkthrough result and stop. Wait for **"use prompt 13"**.
