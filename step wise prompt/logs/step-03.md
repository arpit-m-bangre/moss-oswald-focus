# Step 3 Report — Core Types, Constants & Offline Storage Engine

**Date:** 2026-12-25  
**Scope:** `prompt-03.md` only (no Step 4 work started).  
**Result:** **STATUS: PASSED**

---

## 1. Files Created / Updated

- **Updated** [`src/types.ts`](file:///d:/Moss/src/types.ts) — `Tag`, `EnergyLevel`, `ThemeMode`, `SessionMode`, `BreathMode`, `CharmId`, `CharmDefinition`, `CharmUnlock`, `SessionEntry`, `ThoughtStatus`, `ParkedThought`, `SoundLevels`, `AppSettings`, `AppStateData`, `MossWeekDay`, `MossWeekSummary`.
- **Updated** [`src/constants.ts`](file:///d:/Moss/src/constants.ts) — `TIMER_PRESETS` (`5, 15, 25, 45, 60`), `ENERGY_MINUTES` (`heavy: 5`, `cloudy: 15`, `clear: 25`), `ENERGY_OPTIONS`, `BREATH_PATTERNS` (`calm` 4-4-4 / `stress` 2-1-6), all 8 `CHARMS` (`bowler`, `leaf`, `teacup`, `pup`, `lantern`, `feather`, `sun`, `pebble`) with warm simple unlock lines, `CHARM_MAP`, rotating `BODY_CHECK_CUES`, `COPY` constants, `MAX_KEPT_THOUGHTS = 3`, `STORAGE_KEY = 'oswald_focus_state_v1'`, `BACKUP_VERSION = 1`, `DEFAULT_SOUND_LEVELS`, `createDefaultSettings()`, `DEFAULT_SETTINGS`, `createInitialState()`.
- **Created** [`src/storage/adapter.ts`](file:///d:/Moss/src/storage/adapter.ts) — async `StorageAdapter` interface (`getItem`, `setItem`, `removeItem`), `localStorageAdapter` (safe try/catch + memory fallback), `createMemoryStorageAdapter()` / `memoryStorageAdapter`, `getStorageAdapter()`, `setStorageAdapter()`, `resetStorageAdapter()` (ready for Step 14 `@capacitor/preferences` & Phase 2 `chrome.storage.local`).
- **Created** [`src/storage/backup.ts`](file:///d:/Moss/src/storage/backup.ts) — `exportBackupJson(data)` and strict `parseAndValidateBackup(raw)` returning `{ ok: true, data } | { ok: false, error }` with plain friendly errors. Validates version, plain object shape, arrays, enums, finite numbers, `0..1` sound levels, deduplicates charms, never throws or wipes existing state.
- **Created** [`src/storage/store.ts`](file:///d:/Moss/src/storage/store.ts) — pure immutable helpers:
  - `localDateKey`, `getWeekStartKey` (Mon–Sun)
  - `loadAppData`, `persistAppData`
  - `computeNewCharms` (idempotent, never removes unlocked charms)
  - `saveSession` (supports partial credit, updates `lastNextStep` only when non-empty, triggers `computeNewCharms`)
  - `computeMossWeek` (Mon–Sun calm days shown up, zero red broken-streak reset)
  - `getTodayMinutes`, `getEffortVault` (`feltHardToStart === true`)
  - `addParkedThought`, `getKeptThoughtsCount`, `triageThought` (`keep` enforces max `3` kept today, `letGo` removes safely), `promoteThoughtToReleased`
  - `updateSettings` (immutable merge, clamps sound volumes to `0..1`)
- **Created** [`src/utils/timerMath.ts`](file:///d:/Moss/src/utils/timerMath.ts) — `minutesToMs`, `getRemainingMs`, `getRemainingSeconds`, `getElapsedMs`, `getProgress` (`0..1`), `getElapsedMinutes` (partial credit, 1 decimal), `formatClock` (`MM:SS`).

---

## 2. Charm Unlock Rules (Pure & Permanent)

| Charm | Unlock Condition |
|---|---|
| `bowler` | At least 1 saved session |
| `leaf` | 3+ unique active days |
| `teacup` | 3+ sessions with a non-empty note |
| `pup` | 1+ session marked `feltHardToStart` |
| `lantern` | 1+ session ended at night (`18:00–04:59`) or in `dark` mode |
| `feather` | 1+ session using `starter`, `urge`, or `mvd` mode |
| `sun` | 100+ total calm minutes |
| `pebble` | 7+ unique active days |

---

## 3. Quality Gate

- `npx tsc --noEmit`: Exit `0`
- `npm run build`: Exit `0` (`dist/assets/index-BUkjg9y_.css` `17.10 kB`, `dist/assets/index-C49s1IGT.js` `152.22 kB`, built in `8.19s`)
- Backend / login / analytics / red broken-streak logic: None added.
- Copy tone: Warm, calm, simple everyday English throughout.
