# Fresh Helper Orchestration System — How It Works

## Big Picture
1. **Boss (Main Agent)** never writes the whole app in one messy context.
2. For each step (`0 → 15`), Boss spawns a **brand-new Fresh Helper** with zero old clutter.
3. The Fresh Helper reads:
   - `d:\Moss\features.md`
   - `d:\Moss\ui.md`
   - `d:\Moss\step wise prompt\prompt-XX.md`
   - `d:\Moss\step wise prompt\PROGRESS.md` (only latest status + blocker notes)
4. Helper completes **ONLY that step**, runs its exact **Quality Gate**, writes a short report to `logs/step-XX.md`, and returns structured JSON:
   - `status`: `"passed"` | `"failed"` | `"blocked"`
   - `summary`: short plain-English summary
   - `checks`: list of checks/tests/builds run
   - `blocker`: exact reason (if `"blocked"`)
5. **Boss checks the result:**
   - ✅ `passed` → updates `PROGRESS.md` → **immediately launches the next Fresh Helper (`XX + 1`)**.
   - 🔁 `failed` → launches **1 focused fix helper** with the exact error log → re-verifies gate.
   - 🛑 `blocked` (e.g., missing Android SDK) → logs exact reason in `PROGRESS.md`, **never silently skips**, and pauses cleanly for you.
6. **Hard Stop Rule:** After Step 15 builds the `.apk` (and writes your phone checklist), the runner **STOPS automatically** so you can do the **Real Phone Test manually**.

## Execution Modes
- **Primary (Reliable on Windows):** Boss sequentially invokes one fresh `self` subagent per step (works 100% regardless of Windows `python3` alias!).
- **Workflow Script (`run_phase1.py`):** Ready for `run_workflow` with `Args: {"start_step": 0, "end_step": 13}` (or `0..15` once JDK 17/21 + Android SDK are installed).

## Recommended Two-Stage Run (Zero Surprises)
- **Run A (Ready right now, zero installs needed):** `prompt-00` → `prompt-13` (100% working app, offline fonts, 3D-style Oswald scenes, offline Web Audio sounds, unit tests, Bright/Dark screenshot QA).
- **Android Build Prep (between Run A & Run B):** Either install **JDK 17 (Temurin) + Android Studio/SDK** locally *OR* use our free **GitHub Actions cloud `.apk` builder**.
- **Run B:** `prompt-14` → `prompt-15` (Capacitor Android project, icon/splash, `.apk` build + manual phone test checklist → **STOP**).
