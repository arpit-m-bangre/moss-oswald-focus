# Oswald · Focus (Moss) — Feature List

A calm, simple app to clear brain fog, stop overthinking, start small tasks, remember what you did, and feel proud of showing up.

> **Note:** This app is a friendly daily helper, not medical treatment for OCD. If thoughts or urges feel too heavy, talking to a doctor or therapist helps most.

---

## Problems This App Helps With

| Problem | How the App Helps (In Plain Words) |
|---|---|
| **Brain fog** | Short 30-second breathing, soft sounds, and a screen that slowly gets clearer |
| **Monkey mind (racing thoughts)** | Quick box to write random thoughts and hide them until the timer ends |
| **Procrastination & feeling lazy** | A tiny 2-minute "just start" button and only one task shown at a time |
| **OCD & perfectionism** | No scary red broken streaks, partial minutes still count, no endless lists |
| **Checking again and again** | Gentle message: *"Already saved. You can trust it."* |
| **Weak memory** | Always shows what you are doing right now + saves a 1-line note and next step |
| **Low self-control / phone urges** | Soft reminder when you leave the app + a 90-second "wait out the urge" timer |
| **No routine** | 3 loose time windows (Morning, Afternoon, Night) instead of strict alarms |
| **Low confidence** | Saves a list of *"Times I started even when it felt hard"* + cute charms you keep forever |
| **Losing track of time** | Soft optional bell every 10 or 15 minutes |
| **Feeling bad after missing a day** | Bad-day rule: 3 minutes + 1 line still counts as a good day |
| **Over-planning instead of doing** | Maximum 3 saved tasks for today so you spend time doing, not organizing |

---

## Build Order (Locked)

- **Phase 1 — Android App (`.apk`):** Build the calm mobile app first (fast, offline, works on Android 7.0+ through latest Android).
- **Phase 2 — Browser Extension + Web Desktop App:** Reuse the same core UI and logic for Chrome/Edge/Brave extension (quick focus popup/side panel + site nudge) and full desktop web app (Simple View + Side-by-Side View).

---

## Build First (Phase 1 — Android App, Simple & Actually Useful)

Keep Version 1 clean so you actually open it every day.

### 1. Easy Starting
- **How foggy do you feel?** — Pick one before starting:
  - *Very foggy* → suggests 5 min + breath
  - *A little foggy* → suggests 15 min + brown noise
  - *Clear* → suggests 25 or 45 min
- **2-Minute Start** — Tiny button for days you feel stuck. When 2 minutes end, choose *Keep going* or *Stop and feel good*.
- **One Thing Only** — Write just one small step (example: *"Read 3 pages"*). It stays visible while you work so you don't forget.
- **Timer Choices** — `5`, `15`, `25`, `45`, `60` min, custom time, and Stopwatch mode.

### 2. Calm Down & Clear Your Head
- **30-Second Breath** — Follow Oswald's breathing circle (*In 4s → Hold 4s → Out 4s*).
- **Quick Stress Breath** — Switch to a faster calming breath (*2 short breaths in → 1 long breath out*) when feeling overwhelmed.
- **Fog-to-Sun Screen** — The misty meadow clears into warm sunlight (or a cozy night lantern in dark mode) as your timer moves forward.
- **Offline Sounds** — Soft rain, brown noise (great for noisy thoughts), and forest wind. Simple volume sliders and mute button. Works with no internet.
- **Quick Body Check** — One small reminder on breaks: drink water, drop shoulders, look away from screen, or stretch.

### 3. Thought Box (For Racing / Stuck Thoughts)
- **Quick Catch** — Tap one button (or press `C`) during focus to write any random thought, worry, or idea without stopping your timer.
- **Hidden Till Later** — The app hides it right away so your brain can relax and stop repeating it.
- **Sort After Timer** — For each thought, pick:
  - *Save for later* (max 3 for today)
  - *Let go* (gently fades away)
- **Trust Reminder (optional)** — If you keep checking the thought box, Oswald softly reminds you: *"Already saved. Trust your first check."*

### 4. Gentle Self-Control
- **Soft Return Reminder** — If you switch tabs or leave the app during focus, you see: *"Stay in the moment — your mind is clearing."* with a simple `Return` button.
- **90-Second Wait Timer** — When you want to check your phone or give in to an urge, sit with Oswald for 90 seconds first. Most urges pass by then.
- **No Lost Progress** — Pausing or stopping early never wipes your minutes. Half a session still counts.

### 5. Memory Helper
- **Right-Now Label** — Small line stays on screen showing what you promised to do.
- **1-Line Note** — After each session: *"Write one thing you finished, learned, or noticed."* Add an optional tag: `Study`, `Deep Work`, `Reading`, or `Mindful Break`.
- **Next-Step Note** — Optional tiny line: *"Where should I start next time?"* It auto-fills your next session so restarting tomorrow feels easy.
- **Search Past Notes** — Simple list with tag filter so you can look back anytime.

### 6. No-Guilt Progress & Confidence
- **Weekly Calm Days (No Red Broken Streaks)** — Shows how many days you showed up this week (example: `4 of 7 days`). Missing a day never resets you to zero or turns red.
- **Hard-Start Button** — Tap *"This felt hard to start"* before a session. When you finish, it goes into your **"I did it anyway"** list to remind you that you are stronger than you think.
- **Bad-Day Minimum** — On awful days, just 3 minutes of breathing + 1 short note counts as showing up.
- **Collected Charms** — Unlock cute 3D charms as you use the app (Bowler Hat, Leaf, Teacup, Sleeping Pup, Lantern, Feather, Sun, Pebble). **You never lose them.**

### 7. Look, Feel & Privacy
- **Bright & Dark Modes** — *Morning Meadow* (bright, soft cream & sage) and *Midnight Park* (cozy dark, glowing lantern).
- **Phone-First Layout** — Clean mobile screens with a simple bottom menu (`Focus · Sound · Moments`). *(Desktop *Simple* / *Side-by-Side* views unlock in Phase 2 Web.)*
- **Less Motion Switch** — Turn off floating animations if your eyes feel tired.
- **Works 100% Offline** — Saved right on your device. No login, no ads, no tracking. Includes a simple **Backup / Restore** file button.

### 8. Android App (`.apk`) Native Helpers (Included in Phase 1)
- Detects real phone app switching (Home button / other apps) for the soft return reminder
- Keeps the phone screen gently awake during a timer
- Light buzz (vibration) for breath in/out so you can close your eyes
- Soft notification when timer finishes while app is in the background
- Clean spacing for camera hole and bottom swipe bar

---

## Add Later — Phase 2 (Browser Extension + Web Desktop + Nice Extras)

Build after the Android `.apk` feels great in daily life:
- **Browser Extension (Chrome / Edge / Brave):** Tiny popup/side panel with timer, Thought Box (`C`), sound toggle, and gentle tab-switch reminder
- **Web Desktop App:** Full *Simple View* + *Side-by-Side View* matching the approved desktop boards
- **Voice Typing** — Speak your 1-line note or random thought instead of typing.
- **3 Loose Routine Windows** — Soft checklist for *Morning Clear*, *Afternoon Focus*, and *Night Wind-Down* (no strict clock times).
- **Habit Cue Line** — Write one helper rule like: *"After morning tea, I sit with Oswald for 5 minutes."*
- **Soft Interval Bell** — Gentle quiet chime every 10 or 15 minutes so time doesn't slip away.
- **Weekly Summary Card** — Calm Sunday note showing total minutes, favorite tag, and 3 best lines you wrote.
- **Extra Sounds** — Cozy fireplace or distant soft thunder.

---

## What We Left Out On Purpose

Leaving bad features out makes the app **much better** for brain fog and OCD:
- **No red broken streaks** — missing one day shouldn't make you quit the whole week.
- **No big todo lists, folders, or subtasks** — stops wasting hours organizing instead of starting.
- **No strict hourly schedule** — a late morning won't ruin your day.
- **No loud red alarms or buzzers** — calm reminders work better than panic.
- **No points, leaderboards, or guilt popups** — you only compete with yesterday's fog.
- **No account or internet needed** — open the app and start in 1 second.
