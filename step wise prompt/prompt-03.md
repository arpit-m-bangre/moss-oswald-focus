# Prompt 3 — Core Types, Constants & Offline Storage Engine

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 2 passed  
**Goal:** Build clean TypeScript models, calm simple copy constants, and a rock-solid offline storage + JSON backup engine ready for Android, Web, and Browser Extension.

## Read First
- `d:\Moss\features.md` (all Phase 1 features & rules)
- `d:\Moss\ui.md` (Section 7 & 8 copy and tags)

## Simple Copy Rule
Every constant label, empty message, charm description, and rotating body-check tip must use **short, warm, everyday English**. Examples:
- `"Just sit for 2 min"`
- `"Already saved. You can trust it."`
- `"Good enough counts — you showed up."`
- `"Drink a sip of water"`, `"Drop your shoulders"`, `"Look far away for 20 sec"`, `"Take one easy stretch"`

## Tasks
1. Create `src/types.ts` with clean interfaces:
   - `Tag`: `'Study' | 'Deep Work' | 'Reading' | 'Mindful Break'`
   - `EnergyLevel`: `'heavy' | 'cloudy' | 'clear'`
   - `ThemeMode`: `'light' | 'dark'`
   - `SessionMode`: `'timer' | 'starter' | 'stopwatch' | 'urge' | 'mvd'`
   - `SessionEntry`, `ParkedThought`, `CharmId`, `CharmUnlock`, `AppSettings`, `AppStateData`
2. Create `src/constants.ts`:
   - Presets (`5`, `15`, `25`, `45`, `60`), energy-to-minute mapping (`heavy -> 5`, `cloudy -> 15`, `clear -> 25`)
   - All 8 collectible charms (`bowler`, `leaf`, `teacup`, `pup`, `lantern`, `feather`, `sun`, `pebble`) with simple friendly unlock descriptions
   - Rotating 20s body-check cues
   - Default safe settings & sound levels
3. Create `src/storage/adapter.ts`:
   - Minimal async interface (`getItem`, `setItem`, `removeItem`)
   - Default `localStorage` implementation + easy drop-in hook for `@capacitor/preferences` (Step 14) and `chrome.storage.local` (Phase 2).
4. Create `src/storage/store.ts`:
   - Pure helper functions: `loadAppData`, `saveSession` (supports partial credit!), `computeMossWeek` (calm days shown up Mon–Sun, **no red zero-reset**!), `getTodayMinutes`, `getEffortVault` (`feltHardToStart === true`), `addParkedThought`, `triageThought` (`keep` enforces max `3` kept today, `letGo` removes gracefully), `computeNewCharms` (idempotent, never removes unlocked charms).
5. Create `src/storage/backup.ts`:
   - `exportBackupJson(data)` and strict `parseAndValidateBackup(raw)` (rejects malformed/wrong-version JSON safely with plain friendly error message, never wipes existing data!).

## Do NOT Do
- Do NOT add backend calls, logins, or analytics trackers.
- Do NOT add fragile streak counters that punish missed days with red zero.

## Quality Gate
- `npx tsc --noEmit` and `npm run build` pass with 0 errors.
- Confirm every state helper is a pure function easy to unit-test in Prompt 4.

## Stop & Report
List files created and key helper functions, then stop. Wait for **"use prompt 4"**.
