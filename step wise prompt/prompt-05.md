# Prompt 5 — Offline Web Audio Engine (Android-Hardened)

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 4 passed  
**Goal:** Build a zero-file, 100% offline Web Audio API engine generating **Soft Rain**, **Brown Noise**, **Forest Wind**, and a gentle **singing-bowl chime** — smooth and safe on Android WebView.

## Read First
- `d:\Moss\features.md` (Section 2: Offline Sounds)
- `d:\Moss\ui.md` (Sound Mixer specs)

## Tasks
1. Create `src/audio/soundEngine.ts`:
   - Lazy `AudioContext` creation & safe unlock on first user gesture (handles Android/Safari suspended state cleanly).
   - **Soft Rain:** filtered pink/white noise buffer + gentle high-frequency shimmer.
   - **Brown Noise:** warm deep integrated noise (great for quieting racing thoughts, low harshness).
   - **Forest Wind:** low-passed noise with slow LFO filter sweep (organic breeze feel).
   - **Gentle Chime:** soft warm sine/triangle singing-bowl harmonic fade (completion + breath cue).
   - Master gain + per-channel gain using `linearRampToValueAtTime` / `setTargetAtTime` so sliding volume never clicks or pops!
   - Quick mute / unmute remembering last levels.
   - Clean `dispose()` disconnecting nodes and closing context cleanly (zero memory leaks).
2. Export clean `useSoundMixer` hook (`src/hooks/useSoundMixer.ts`) syncing sliders to `AppSettings.soundLevels` with safe persistence.
3. Add preset helper mixes: `Calm Rain`, `Deep Brown`, `Quiet Forest`.

## Do NOT Do
- Do NOT download or bundle MP3/OGG files (keeps `.apk` tiny!).
- Do NOT auto-play audio before a user taps.
- Do NOT use harsh alarm beep tones.

## Quality Gate
- `npx tsc --noEmit` and `npm run build` pass with 0 errors.
- Confirm engine works gracefully if `AudioContext` is unavailable in test/jsdom environment.

## Stop & Report
List synthesized sound channels and hardening safeguards, then stop. Wait for **"use prompt 6"**.
