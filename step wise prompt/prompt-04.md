# Prompt 4 — Pure Logic Unit Tests (Vitest)

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 3 passed  
**Goal:** Write fast, clear Vitest unit tests covering every fragile app rule so zero bugs sneak into timer credit, Moss Week, charms, Thought Box, or backup restore.

## Read First
- `src/types.ts`
- `src/constants.ts`
- `src/storage/store.ts`
- `src/storage/backup.ts`

## Tasks
1. Configure Vitest cleanly in `vite.config.ts` (or `vitest.config.ts`) if not done yet.
2. Create `src/utils/timerMath.ts` (pure helpers for remaining time from `targetEndMs`, progress `0..1`, elapsed minutes for partial credit, formatting `mm:ss` / `hh:mm:ss`).
3. Write unit tests under `src/__tests__/`:
   - `timerMath.test.ts`:
     - Exact remaining time after a simulated 5-minute sleep/background jump
     - Pause & resume preserves exact remaining time
     - Partial stop (`11m` of `25m`) returns valid elapsed minutes
     - Stopwatch mode counts upward cleanly
   - `store.test.ts`:
     - `computeMossWeek` counts calm days accurately across week boundaries and missed days (no penalty reset!)
     - `triageThought` enforces max `3` kept thoughts for today; `letGo` removes safely
     - `computeNewCharms` unlocks each charm once and **never** removes unlocked charms
     - `getEffortVault` returns only `feltHardToStart` sessions
     - `saveSession` updates `lastNextStep` only when user provided one
   - `backup.test.ts`:
     - Valid export → import round-trip matches original data
     - Corrupt JSON, missing fields, or invalid types rejected safely with friendly message

## Do NOT Do
- Do NOT write brittle UI snapshot tests yet.
- Do NOT change business rules just to make a bad test pass — fix real bugs if found.

## Quality Gate
- `npx vitest run` exits `0` with 100% passing tests.
- `npx tsc --noEmit` exits `0`.

## Stop & Report
Show test count and pass summary (plus any bugs caught & fixed), then stop. Wait for **"use prompt 5"**.
