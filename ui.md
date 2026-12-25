# Oswald · Focus (Moss) — UI Design Spec

Single source of truth for the **Phase 1 Android App (`.apk`)** and **Phase 2 Browser Extension + Web Desktop App**, matching all 6 approved 3D Oswald × Moss design boards and every feature in [features.md](./features.md).

> **Locked Phase Order:**
> - **Phase 1 (Primary):** Android Mobile App (`.apk`) — Section 7 screens, Bright & Dark modes, native Capacitor plugins.
> - **Phase 2:** Browser Extension (Chrome/Edge/Brave MV3) + Full Web Desktop App — Section 6 screens.

---

## 1. Reference Design Boards

All 6 boards share one consistent soft-clay 3D visual world:

| Board | Platform & Mode | Reference File |
|---|---|---|
| Mobile 4-Screen Flow | Phone APK — Bright (`Arrive & Setup`, `Quiet Focus`, `Mindful Breath`, `Clarity & Moments`) | `oswald_moss_3d_8k_1798206998432.jpg` |
| Desktop 01 | Web Desktop — Bright *Quiet Focus Sanctuary* | `oswald_desktop_01_bright_focus_1798207051956.jpg` |
| Desktop 02 | Web Desktop — Dark *Midnight Park Sanctuary* | `oswald_desktop_02_dark_focus_1798207106456.jpg` |
| Desktop 03 | Web Desktop — Bright *Calm Bento Workspace* | `oswald_desktop_03_bright_bento_1798207165300.jpg` |
| Desktop 04 | Web Desktop — Dark *Midnight Bento Workspace* | `oswald_desktop_04_dark_bento_1798207302967.jpg` |
| Desktop 05 | Web Desktop — Bright vs Dark *Arrive Breath* | `oswald_desktop_05_breath_compare_1798207244351.jpg` |

> Full paths live under: `C:\Users\Arpik\.gemini\antigravity\brain\60f11f23-bcdd-461e-b928-71a4f398e4d2\`

---

## 2. Visual Vibe & Art Direction

- **Style:** Tactile soft-clay 3D miniature diorama (matte velvet clay shaders, gentle morning sunlight or warm lantern glow, soft shadows, rounded forms).
- **Mascots:** Chubby matte-blue octopus wearing a dark bowler hat (**Oswald**) + small tan dachshund puppy resting or curious beside him.
- **No harsh lines:** Zero thick black wireframe borders, zero neon accents, zero red alert badges or harsh flash animations.
- **Emotional tone:** Quiet, welcoming, cozy, zero guilt. Every screen feels like opening a peaceful window in the morning or at night.

---

## 3. Color Tokens

### Bright Mode — *Morning Meadow*

| Role | Token | Hex | Usage |
|---|---|---|---|
| Canvas background | `--bg-canvas` | `#ECEFE9` | Outer soft sage-cream page backdrop |
| Card surface | `--bg-surface` | `#F4F1EA` | Bento cards, sheets, modals |
| Frosted glass | `--bg-glass` | `rgba(244, 241, 234, 0.80)` | Floating timer card, top bar, sound pill (`backdrop-blur: 14px`) |
| Subtle border | `--border-soft` | `rgba(43, 61, 74, 0.08)` | Hairline edges around rounded cards |
| Primary sage | `--accent-sage` | `#5E7E66` | Primary buttons (`Start Focus`, `Pause Focus`), active nav pill, sliders, progress bar |
| Sky blue (Oswald) | `--accent-sky` | `#6C93B0` | Selected duration chip (`25`), dial progress arc, breathing ring tint |
| Dawn gold | `--accent-gold` | `#EBD8A8` | Morning sunbeam glow, `Resume` break button |
| Warm tan (Pup) | `--accent-tan` | `#C88B56` | Subtle warmth highlight (never error/warning) |
| Text primary | `--text-primary` | `#2B3D4A` | Timer numerals, headings, main copy |
| Text muted | `--text-muted` | `#64747C` | Captions, inactive tabs, helper text |

### Dark Mode — *Midnight Park*

| Role | Token | Hex | Usage |
|---|---|---|---|
| Canvas background | `--bg-canvas` | `#0F1517` | Outer deep slate-pine backdrop |
| Card surface | `--bg-surface` | `#141D1B` | App shell background |
| Frosted dark glass | `--bg-glass` | `rgba(30, 42, 39, 0.78)` | Floating timer card, bento panels, top bar (`backdrop-blur: 16px`) |
| Subtle border | `--border-soft` | `rgba(232, 236, 230, 0.10)` | Soft translucent glass edge |
| Moonlit moss | `--accent-sage` | `#8BA88E` | Primary buttons, active preset chip, sliders, progress bar |
| Lantern amber | `--accent-gold` | `#E8BE7A` | Warm lantern glow, fireflies, glowing streak dots |
| Soft Oswald blue | `--accent-sky` | `#6C93B0` | Mascot tone, gentle cool accents |
| Text primary | `--text-primary` | `#E8ECE6` | Timer numerals, headings, main copy |
| Text muted | `--text-muted` | `#96A4A0` | Subtitles, inactive tabs, secondary labels |

### Rules
- **Never use harsh red** anywhere in the UI (no red missed-day X, no red countdown panic).
- Maintain `>= 4.5:1` contrast for all readable body text and button labels.
- Dark mode uses soft pine-slate (`#0F1517` / `#141D1B`), never pure harsh `#000000`.

---

## 4. Typography

- **Primary UI & Numerals:** `Outfit` (fallback: `ui-rounded, 'SF Pro Rounded', system-ui, sans-serif`)
- **Soft Warm Body / Notes:** `Nunito` (fallback: `'Segoe UI', system-ui, sans-serif`)
- **Rules:**
  - Always use `font-variant-numeric: tabular-nums` on timers and counters so digits never jump.
  - Use calm **sentence case** everywhere (`stay in the moment`, `today · clarity`, `write one thing you noticed`). No shouting all-caps eyebrows.
  - Minimum readable label size: `12px`.

| Element | Size (Desktop) | Size (Mobile) | Weight |
|---|---|---|---|
| Sanctuary Timer | `64px–72px` | `44px–52px` | `500`–`600` |
| Bento Hero Timer | `48px–56px` | `40px` | `600` |
| Screen Title | `20px–22px` | `18px–20px` | `600` |
| Card Title | `14px–15px` | `14px` | `600` |
| Body / Note | `14px` | `14px` | `400` |
| Pill / Nav / Caption | `12px–13px` | `12px` | `500` |

---

## 5. Surfaces, Shapes & Motion

- **Corner radii:**
  - Bento / floating timer cards: `24px` (`rounded-3xl`)
  - Compact inner cards / note box / modals: `18px`
  - Buttons, presets, sound pills, nav container: `9999px` (full pill)
  - 3D charm tile boxes: `16px`
- **Shadows:** Soft tinted elevation only — zero hard grey SaaS drop shadows.
  - Bright: `0 12px 32px -12px rgba(43, 61, 74, 0.14)`
  - Dark: `0 16px 36px -14px rgba(0, 0, 0, 0.45)`
- **Fog-to-Clarity progression (`0% → 100%`):**
  - `0%`: Thick soft mist blurs mid-background; sun / lantern glow low (`opacity: 0.3`).
  - `50%`: Mist drifts apart and lowers; trees and Oswald sharpen; warm rays emerge.
  - `100%`: Full clarity; gentle golden sunlight (Bright) or cozy lantern + fireflies (Dark); calm smile pulse + soft chime.
- **Breathing bubble motion:** Smooth 12s loop (`Inhale 4s` expand → `Hold 4s` glow → `Exhale 4s` contract). Supports **Quick Stress Breath** (`2s in + 1s top-up → 6s slow exhale`).
- **Reduced Motion toggle:** When enabled (or OS `prefers-reduced-motion: reduce`), freezes drifting clouds, fireflies, and zoom; replaces breath scaling with a clean progress ring and text cue.

---

## 6. Phase 2 — Desktop Web App Layouts *(+ Browser Extension)*

Shared floating top bar across all desktop views:
- **Left:** tiny 3D bowler hat icon + `oswald · focus`
- **Center / Right nav pills:** `Focus` · `Sound` · `Moments` · `Journal`
- **Far right toggles:** View switcher (*Simple Sanctuary* ↔ *Side-by-Side Bento*), Bright/Dark sun-moon toggle, Settings/Backup icon.

### 6A. Quiet Focus Sanctuary — Bright (`Desktop 01`) & Dark (`Desktop 02`)
Full-bleed 3D meadow (morning sunbeams in Bright, glowing lantern + crescent moon + fireflies in Dark) with Oswald reading on a woven picnic blanket beside his teacup and sleeping pup on the **right side**.

```
+-------------------------------------------------------------------+
| [hat] oswald · focus            [Focus] [Sound] [Moments] [(*) ]  |
|                                                                   |
|   +-----------------------------+                                 |
|   |   fog clearing · 42%        |          \  sunbeams / moon     |
|   |                             |                                 |
|   |          18:42              |         (Oswald reading +       |
|   |   [15][25][45][60][Custom]  |          tea + sleeping pup)    |
|   |  Right now: [one small step]|                                 |
|   |   [Pause Focus] [Breath 30s]|       ~~~ woven blanket ~~~     |
|   +-----------------------------+                                 |
|                                                                   |
|  [| Soft rain · Forest wind]                         [+ Thought]  |
+-------------------------------------------------------------------+
```
- Timer card floats cleanly on the **left** so Oswald stays completely visible.
- Bottom-left: floating sound pill opens quick mixer popover.
- Bottom-right: floating `+ Thought` pebble (shortcut `C`) opens the **Thought Box** without blocking the view.

### 6B. Calm Bento Workspace — Bright (`Desktop 03`) & Dark (`Desktop 04`)
Two-column rounded bento grid (`60%` left hero / `40%` right 3 stacked calm cards), `gap: 16px`, `max-width: 1240px`.

```
+-------------------------------------------------------------------+
| [hat] oswald · focus       ( Focus | Sound | Moments | Journal )  |
|                                                          [(*)]    |
|  +----------------------------------+  +-----------------------+  |
|  |                                  |  | Ambient Soundscape    |  |
|  |      3D Oswald & Pup Scene       |  | Soft rain    [===o-]  |  |
|  |     (sunbeams / night lantern)   |  | Brown noise  [==o--]  |  |
|  |                                  |  | Forest wind  [=o---]  |  |
|  |        +----------------+        |  +-----------------------+  |
|  |        |     25:00      |        |  +-----------------------+  |
|  |        | [15][25][45][60]|       |  | Today's Clarity       |  |
|  |        |  [Start Focus] |        |  | 50m        4/7 days   |  |
|  |        | 30s arrive · 2m|        |  | [===============    ] |  |
|  |        +----------------+        |  | (o)(o)(o)(o)( )( )( ) |  |
|  +----------------------------------+  +-----------------------+  |
|                                        +-----------------------+  |
|                                        | Moments & Latest Note |  |
|                                        | "Finished ch 3 calmly"|  |
|                                        | [hat][leaf][cup][pup] |  |
|                                        +-----------------------+  |
+-------------------------------------------------------------------+
```

### 6C. Arrive Breath — Bright vs Dark (`Desktop 05`)
Centered clean space — no clutter. Oswald sits under the rounded sage tree (with crescent moon + soft fireflies in Dark Mode) inside a translucent 3D frosted glass breathing bubble.
- Center label: `Inhale · 4s` / `Hold · 4s` / `Exhale · 4s` (or `Quick stress breath` switcher)
- Small cycle dots below: `Inhale 4s · Hold 4s · Exhale 4s`
- Bottom-left: quick sound pills (`Soft rain 65%`, `Brown noise 40%`)
- Bottom-right: quiet link `Skip breath → Start 25m`

---

## 7. Phase 1 — Mobile / Android `.apk` Layout (`oswald_moss_3d_8k`)

Designed for thin-bezel Android phones (`360px–430px` wide) with punch-hole camera top padding (`env(safe-area-inset-top)`) and bottom gesture bar clearance (`env(safe-area-inset-bottom)`).

### 4 Core Mobile Screens
1. **01 · Arrive & Setup**
   - Header: tiny bowler hat icon + `oswald · focus` + subtitle `help oswald clear the fog` + sun/moon icon.
   - 3D scene card: Oswald & pup on misty moss hill.
   - Energy selector pills: `Very foggy (5m)` · `A little (15m)` · `Clear (25m)` *(optional 1-tap)*.
   - Tactile circular radial dial showing `25:00`.
   - Preset chips: `15` · `25` · `45` · `60` + `Custom` / `∞`.
   - Compact single-line input: `One small step...` + gentle toggle `This felt hard to start`.
   - Primary pill button `Start Focus` + quiet links below: `2m quick start` · `30s arrive breath`.

2. **02 · Quiet Focus (Fog Clearing)**
   - Header: `deep focus` + active sound pill (`soft rain · wind`).
   - Full-width misty clearing diorama with Oswald reading + teacup + sleeping pup (or glowing lantern in Dark Mode).
   - Crisp `18:42` timer + tiny `Right now: ___` line.
   - Calm whisper line: `stay in the moment — your mind is clearing.`
   - Controls: `Pause Focus` + subtle circular `+ Thought` button + `90s urge wait` icon.
   - On tab/app return: soft translucent overlay card *"Stay in the moment — your mind is clearing."* + single `Return` pill.

3. **03 · Mindful Breath / Urge Wait**
   - Header: `take a breath` (or `ride the urge · 90s`).
   - Oswald under sage tree inside glowing 3D glass breathing bubble (`Inhale · 4s`).
   - Clean breath mode switch: `Calm 4-4-4` · `Quick stress`.
   - Soft timer `05:00` (or `01:30` for urge wait) + warm cream-gold `Resume` pill + `or skip breath`.

4. **04 · Clarity & Moments**
   - Header: `today · clarity`.
   - Soft elevated stats card: `50m` today · `4/7` calm days this week (Moss Week — **no red broken streaks**) · gentle sage progress bar + 7 calm dots.
   - **1-Line Memory Card** (appears right after a session, also viewable here): *"Write one thing you finished, learned, or noticed."* + tags (`Study`, `Deep Work`, `Reading`, `Mindful Break`) + optional *"Where to start next time"*.
   - **Collected Moments** shelf: rounded 3D charm tiles (`Bowler Hat`, `Moss Leaf`, `Teacup`, `Sleeping Pup`, `Lantern`, `Feather`, `Sun`, `Pebble`) — locked charms show soft desaturated silhouette.
   - Quick tabs inside Clarity: `Notes` · `I did it anyway` (hard-start list) · `Thought box` · `Backup`.

### Mobile Floating Bottom Pill Nav
Anchored cleanly above Android gesture bar (auto-hides gently during active focus):
- `Focus` · `Sound` · `Moments`

---

## 8. Modals, Sheets & Micro-States (Mapped to `features.md`)

- **Sound Mixer Sheet (mobile) / Popover (desktop):** 3 thick tactile pill sliders (`Soft rain`, `Brown noise`, `Forest wind`) + master mute + quick volume presets.
- **Thought Box Drawer:** Single quick input (`Write it down & hide it...`), `Hide till end` button. Re-opening repeatedly triggers optional gentle line: *"Already saved. You can trust it."* Post-session shows calm cards with `Save for later` (max 3) and `Let go` (soft fade-out).
- **Body Check Micro-Card (on break):** Rotating 1-tap calm chip: *Drink water* · *Drop shoulders* · *Look 20ft away* · *Stretch 20s*.
- **Post-Session Memory Modal:** Partial/early sessions show exact same warm screen (*"Good enough counts — you showed up."*). Shows sunbeam pulse + newly unlocked 3D charm (if earned).
- **Return Guard Overlay:** Soft frosted backdrop + `"Stay in the moment — your mind is clearing."` + `Return` button. Never flashes red or wipes progress.

---

## 9. Visual Asset Slots (Easy Swap)

Keep all scene artwork inside `public/assets/` so static images or future 3D PNG renders swap in with zero code changes:
- `scene-setup-light.webp` / `scene-setup-dark.webp`
- `scene-focus-light.webp` / `scene-focus-dark.webp`
- `scene-breath-light.webp` / `scene-breath-dark.webp`
- `charms/` (`bowler.webp`, `leaf.webp`, `teacup.webp`, `pup.webp`, `lantern.webp`, `feather.webp`, `sun.webp`, `pebble.webp`)

*(Fallback before final image assets are sliced: crisp layered SVG + CSS volumetric fog/sunbeam/lantern gradients matching exact palette tokens.)*

---

## 10. Validation Checklist

- [ ] Matches all 6 approved 3D Oswald × Moss design boards (bright & dark desktop + mobile)
- [ ] Every Version 1 feature in `features.md` has a clear home screen or sheet
- [ ] Zero red broken streaks, zero harsh alarms, zero nested todo trees
- [ ] Consistent palette, rounded radii, frosted glass, and `Outfit` / `Nunito` type scale
- [ ] Android `.apk` safe-area spacing, punch-hole padding, and floating bottom pill nav defined
- [ ] Reduced-motion and offline-first privacy states specified
