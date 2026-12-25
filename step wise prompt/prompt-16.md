# Prompt 16 — Phase 1 Freeze & Clean Handoff

**Phase:** 1 Final  
**Depends on:** Prompt 15 passed  
**Goal:** Run a final verification sweep, clean stray debug artifacts, and document exact build, install, backup, and Phase 2 entry instructions in `README.md`.

## Read First
- Skill: `verify-and-stop`
- `d:\Moss\features.md`, `d:\Moss\ui.md`, `d:\Moss\steps.md`

## Tasks
1. Run final clean checks:
   - `npx tsc --noEmit`
   - `npx vitest run`
   - `npm run build`
2. Scan code for stray `console.log`, unused dead files, broken links, or exposed secrets.
3. Create/update `d:\Moss\README.md` with plain simple instructions:
   - What **Oswald · Focus (Moss)** does (simple words)
   - How to run locally (`npm install`, `npm run dev`)
   - How to run tests (`npx vitest run`)
   - How to rebuild the Android `.apk` (`npm run build && npx cap sync android`, Android Studio / Gradle command)
   - How to safely back up & restore notes/charms
   - Exact note pointing to Phase 2 (**Prompt 17–19**) when ready for Web Desktop + Browser Extension.

## Do NOT Do
- Do NOT add new features or refactor working code.
- Do NOT touch unrelated docs outside what needs final accuracy updates.

## Quality Gate
- Clean passing `tsc`, `vitest`, and `build`; `README.md` complete and accurate.

## Stop & Report
Deliver concise Phase 1 completion summary and stop. Wait for **"use prompt 17"** whenever ready for Phase 2!
