# Prompt 15 — Build, Shrink & Verify Android `.apk`

**Phase:** 1 (Android App `.apk`)  
**Depends on:** Prompt 14 passed  
**Goal:** Build the installable **Debug APK** (and configure safe **Release APK** shrinking/signing docs), measure `.apk` size, and walk through the full real-device checklist.

## Read First
- `d:\Moss\steps.md` (Step 15)

## Tasks
1. Build **Debug APK** (`android\gradlew.bat assembleDebug` from `d:\Moss\android`). Report exact `.apk` output path and size (target `< 10 MB`).
2. Configure release build block carefully (`minifyEnabled` / R8 shrink tips kept safe for Capacitor plugins) and write clear step-by-step **Release Signing Guide** (user creates keystore locally outside git — never generate/store secret passwords in code!).
3. Run/provide the **Real-Device Acceptance Checklist**:
   - [ ] Fresh install opens fast with smooth splash (no harsh flash)
   - [ ] Works completely in **Airplane Mode** (fonts, scenes, sounds, storage all offline)
   - [ ] Screen locked for 2+ minutes → timer stays accurate & soft notification arrives on finish
   - [ ] Switching to another app and returning shows gentle *"Stay in the moment"* Return Guard
   - [ ] Eyes-closed breath haptic pulses feel soft and timed cleanly
   - [ ] Hardware **Back** button closes sheets/modals first; never abruptly kills active session
   - [ ] Bright ↔ Dark mode updates status bar & navigation bar cleanly
   - [ ] Safe areas respect punch-hole camera and bottom gesture swipe bar
   - [ ] Backup **Export & Restore** recovers notes, charms, and settings cleanly
4. If phone/emulator is connected via `adb`, install and verify launch logs (`adb install -r` + check zero fatal crashes).

## Do NOT Do
- Do NOT commit `.jks` / `.keystore` / signing passwords anywhere in the repo.
- Do NOT mark untested device checks as passed — clearly mark **Verified** vs **Needs manual phone test**.

## Quality Gate
- Valid `.apk` built cleanly; exact path, size, and verification matrix reported.

## Stop & Report
Show `.apk` path, size in MB, and checklist status, then stop. Wait for **"use prompt 16"**.
