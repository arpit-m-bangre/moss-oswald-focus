# Prompt 11 — Sound Mixer Sheet + Post-Session Memory & Triage

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 10 passed  
**Goal:** Build the tactile **Ambient Soundscape Mixer** bottom sheet and the warm **Post-Session Memory & Thought Triage** modal (with partial credit, Next-Step Bookmark, Body Check tip, and newly unlocked charm celebration).

## Read First
- `d:\Moss\features.md` (Sections 2, 3, 5, 6)
- `d:\Moss\ui.md` (Section 8 Modals & Sheets)

## Simple Copy Rule
- Mixer labels: `"Soft rain"`, `"Brown noise"`, `"Forest wind"`, `"Calm mixes"`
- Completion title (full): `"You cleared the fog."`
- Completion title (partial): `"Good enough counts — you showed up."`
- Note prompt: `"Write one thing you finished, learned, or noticed."`
- Next-step prompt: `"Where should I start next time?"`
- Triage buttons: `"Save for later"` · `"Let go"`

## Tasks
1. Create `src/components/SoundMixerSheet.tsx`:
   - Smooth rounded bottom sheet (tap backdrop or `Esc` / Android Back to close).
   - 3 thick tactile pill sliders: `Soft rain`, `Brown noise`, `Forest wind` with clean percentage readouts (`tabular-nums`).
   - Master mute pill + 3 quick preset chips (`Calm Rain`, `Deep Brown`, `Quiet Forest`).
   - Subtle `"Works 100% offline"` caption.
2. Create `src/components/MemoryCompleteModal.tsx`:
   - Gentle warm glow + newly unlocked **3D Charm badge** (if a charm was just earned!).
   - Rotating **20s Body Check** chip (*Drink a sip of water · Drop your shoulders · Look far away · Stretch*).
   - If the session had parked thoughts, show a clean **Thought Triage** list right above or in step 1:
     - `Save for later` (disabled softly once 3 kept for today, with plain tip: `"You already saved 3 for today."`)
     - `Let go` (smooth soft fade-out!)
   - 1-line memory input + optional tag pills (`Study`, `Deep Work`, `Reading`, `Mindful Break`).
   - Optional `"Where should I start next time?"` input (auto-loads next session!).
   - Primary `Save note` pill + quiet `Skip for now` (still saves session minutes!).

## Do NOT Do
- Do NOT punish skipping the note or stopping early.
- Do NOT make sliders tiny or hard to drag with a thumb (`>= 44px` hit height!).

## Quality Gate
- Verify slider drags run smoothly without audio crackles.
- Verify saving/skipping note, partial credit, Next-Step Bookmark persistence, Thought Box cap (`max 3`), and charm unlock once-only rule.
- `npx tsc --noEmit` and `npm run build` pass cleanly.

## Stop & Report
Summarize sheets built and test check results, then stop. Wait for **"use prompt 12"**.
