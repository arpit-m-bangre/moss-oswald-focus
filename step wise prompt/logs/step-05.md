# Step 5 — Offline Web Audio Engine (Android-Hardened)

**Status:** PASSED

## Summary
- Added [soundEngine.ts](file:///d:/Moss/src/audio/soundEngine.ts): pure Web Audio API procedural synthesizer (zero external MP3/OGG files), lazy `AudioContext` creation with `unlock()` handling `AudioContext` / `webkitAudioContext` suspended state cleanly, and safe no-op fallback when unavailable.
- Added [useSoundMixer.ts](file:///d:/Moss/src/hooks/useSoundMixer.ts): connects channel sliders, mute/unmute, presets, `unlock`/`suspend`/`resume`, `playChime`, and `onLevelsChange` persistence callback.
- Added [soundEngine.test.ts](file:///d:/Moss/src/__tests__/soundEngine.test.ts): 4 tests covering jsdom no-op safety, clamping & mute memory, lazy unlock + `setTargetAtTime` ramping + chimes + suspend/resume + idempotent dispose, and `useSoundMixer` state/preset wiring.

## Synthesized Channels & Presets
- **Soft Rain:** Paul Kellet pink noise bed (lowpass `1700 Hz`, seamless tail crossfade) + gentle white-noise drizzle shimmer (bandpass `4200 Hz`, gain `0.06`).
- **Brown Noise:** Leaky-integrated brown noise (normalized, seamless tail crossfade) through warm lowpass (`480 Hz`).
- **Forest Wind:** Pink noise through lowpass (`360 Hz`, Q `1.8`) modulated by slow sine LFO (`0.09 Hz`, depth `210 Hz`).
- **Gentle Chime (`playChime('complete' | 'breath')`):** Soft sine/triangle singing-bowl harmonics with smooth fade-in and exponential decay; auto-disconnects on end.
- **Presets (`SOUND_PRESETS`):** `Calm Rain` (`0.70 / 0.15 / 0.15`), `Deep Brown` (`0.10 / 0.75 / 0.10`), `Quiet Forest` (`0.25 / 0.10 / 0.65`).

## Hardening Safeguards
- Never creates or auto-plays `AudioContext` before user gesture.
- Clamps levels to `[0, 1]` and guards `NaN`/`Infinity`.
- Smooth `cancelScheduledValues` + `setTargetAtTime` ramping on master and per-channel gains (zero clicks/pops).
- Mute/unmute ramps master gain while preserving channel levels.
- Safe `suspend()`/`resume()` wrapping WebView rejections; idempotent `dispose()` stops sources, disconnects nodes, and closes context.
- Complete no-op safety if `AudioContext` is absent (jsdom/older runtimes).

## Quality Gate
- `npx tsc --noEmit`: exit `0`
- `npx vitest run`: exit `0` — 4 files passed, 36 tests passed (`262ms` test duration)
- `npm run build`: exit `0` — `dist/assets/index-DWt1txaa.js` (`152.22 kB`, gzip `48.88 kB`)
