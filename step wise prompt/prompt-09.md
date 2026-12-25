# Prompt 9 — Screen 2: Quiet Focus + Thought Box + Return Guard

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 8 passed  
**Goal:** Build the peaceful **Quiet Focus** screen (fog clears as timer runs), instant **Thought Box** drawer for racing thoughts, and the gentle **Return Guard** overlay.

## Read First
- `d:\Moss\features.md` (Sections 3 & 4)
- `d:\Moss\ui.md` (Section 7 Screen 02, Section 8)
- Reference board: `oswald_moss_3d_8k_1798206998432.jpg`

## Simple Copy Rule
- Header: `"deep focus"` (or `"just 2 minutes"` for starter mode)
- Whisper line: `"stay in the moment — your mind is clearing."`
- Thought Box placeholder: `"Write it down and hide it..."`
- Trust line (after repeat opens): `"Already saved. You can trust it."`
- Return Guard: `"Stay in the moment — your mind is clearing."` + `"Return"`

## Tasks
1. Create `src/components/QuietFocus.tsx`:
   - Minimal header: mode label + clickable active sound pill (opens Sound Mixer sheet).
   - Full-width **Fog-to-Clarity diorama** (`SceneCanvas`, `variant="focus"`, live `progress` `0..1`).
   - Crisp `tabular-nums` timer + quiet percentage label (`fog clearing · 42%` or stopwatch elapsed).
   - Compact **Right-Now Anchor** pill if user wrote one small step (`Right now: ___`).
   - Calm whisper line underneath timer.
   - Controls: soft outline `Pause Focus` / `Resume` pill, quiet `Finish early` link (*always saves partial minutes!*), and small floating `+ Thought` button (also bound to `C` key).
2. Create `src/components/ThoughtBoxDrawer.tsx`:
   - Bottom sheet with one quick input + `Hide till end` primary button.
   - Never displays the list of hidden thoughts during active focus (so brain trusts it's safe and stops re-reading!).
   - If user re-opens Thought Box `>= 2` times in one session and `antiCheckPrompt` is on, softly shows: `"Already saved. You can trust it."` (no scolding!).
3. Create `src/components/ReturnGuardOverlay.tsx`:
   - Soft frosted modal overlay triggered when `useVisibilityGuard` detects returning from another tab/app.
   - Warm message + single `Return` pill button. Never resets or penalizes timer!

## Do NOT Do
- Do NOT flash red or show guilt warnings when leaving or finishing early.
- Do NOT clutter the active focus screen with stats, streaks, or charts.

## Quality Gate
- Simulate pausing, finishing early, parking thoughts (hides immediately!), repeated check trust cue, and tab-switch return guard.
- `npx tsc --noEmit` and `npm run build` pass cleanly.

## Stop & Report
Summarize interactions built and build status, then stop. Wait for **"use prompt 10"**.
