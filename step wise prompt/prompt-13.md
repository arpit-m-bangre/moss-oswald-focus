# Prompt 13 — Visual QA, Accessibility & React Performance Audit

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 12 passed  
**Goal:** Polish every pixel, verify real screenshots across Android phone widths in Bright & Dark modes, fix accessibility issues, and eliminate unnecessary React re-renders.

## Read First
- `d:\Moss\ui.md` (Section 10 Validation Checklist)
- Skills: `web-design-guidelines`, `vercel-react-best-practices`, `impeccable`

## Tasks
1. Run app locally (`npm run dev`) and inspect in browser / headless check across **3 phone sizes** in **both Bright & Dark modes**:
   - `360×800` (compact budget Android)
   - `393×852` (modern standard)
   - `412×915` (large Android)
2. Check every screen (`Arrive & Setup`, `Quiet Focus`, `Mindful Breath`, `Sound Mixer`, `Thought Box`, `Memory Modal`, `Clarity Dashboard`, `Settings`):
   - Zero horizontal overflow, zero clipped text, zero overlapping bottom nav
   - Safe-area top & bottom spacing looks clean
   - Tap targets `>= 44px`, legible contrast `>= 4.5:1`, visible keyboard focus rings
   - Input fields stay visible cleanly when software keyboard opens
   - Copy scan: confirm zero jargon, zero harsh red text, zero guilt wording!
3. Run React performance review:
   - Ensure timer ticks do NOT re-render `ClarityDashboard`, `CharmIcon` grid, or `SoundMixerSheet` unnecessarily (`memo` / clean state placement where measured helpful).
   - Ensure zero `AudioContext` / interval / listener leaks.
4. Check Vite production build (`npm run build`): inspect bundle/chunk sizes & verify total `dist/` stays lean (`< 2 MB` JS+CSS+fonts before Android wrapper!).

## Do NOT Do
- Do NOT rewrite working architecture or add new features during QA. Fix only real visual, a11y, copy, or perf issues.

## Quality Gate
- Zero console errors or warnings.
- `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all pass cleanly.
- All 3 Android widths pass in both Bright & Dark modes.

## Stop & Report
List exact issues found & fixed + final `dist/` size, then stop. Wait for **"use prompt 14"**.
