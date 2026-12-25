# Real-Phone Test Checklist — Oswald · Focus (`.apk`)

After GitHub Actions finishes, download **`oswald-focus-debug-apk`**, unzip `app-debug.apk`, copy it to your Android phone, and install it *(allow "Install unknown apps" for your browser/file manager once)*.

Then test these 9 quick items:

- [ ] **1. Clean launch & splash:** App opens fast with soft bowler-hat Oswald splash (no blinding white flash in Dark Mode).
- [ ] **2. Offline / Airplane Mode:** Turn on Airplane Mode. Fonts, Oswald scenes, timers, and Sound Mixer (*Soft rain*, *Brown noise*, *Forest wind*) all work with zero internet.
- [ ] **3. Screen lock accuracy:** Start a `2m` or `5m` timer, lock phone for 2+ min. Timer finishes accurately and shows the soft notification: *"Oswald cleared the fog — come write one calm line."*
- [ ] **4. App-switch Return Guard:** Start Focus, press Home / open another app, come back. You see *"Stay in the moment — your mind is clearing."* with a single `Return` button (elapsed time preserved!).
- [ ] **5. Eyes-closed breath haptics:** Open `30s arrive breath`, toggle **Soft chime & buzz**, close your eyes. Feel gentle pulse on `Inhale`, `Hold`, `Exhale`.
- [ ] **6. Hardware Back button:** Open Sound Mixer or Thought Box, press phone **Back** — closes the sheet cleanly instead of closing the app.
- [ ] **7. Bright & Dark mode sync:** Toggle Dark Mode in Setup/Settings. Top status bar color and icons flip cleanly (`#ECEFE9` ↔ `#0F1517`).
- [ ] **8. Safe areas & keyboard:** Check punch-hole camera top padding, bottom gesture bar clearance, and typing a 1-line memory note with Gboard open (nothing hidden).
- [ ] **9. Backup Export & Restore:** Export backup file in Settings, add a note, restore backup — old notes, charms, and settings return cleanly.

Once all 9 feel good, tell me **"use prompt 16"** to freeze Phase 1 (and note any tiny tweaks you want fixed first!).
