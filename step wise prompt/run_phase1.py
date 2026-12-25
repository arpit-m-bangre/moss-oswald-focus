"""Sequential Fresh-Helper workflow runner for Oswald · Focus (Moss) Phase 1.

Usage via run_workflow:
  run_workflow(
      ScriptPath="d:/Moss/step wise prompt/run_phase1.py",
      Description="Run Phase 1 Fresh-Helper steps",
      Args={"start_step": 0, "end_step": 13},
  )

Stops cleanly BEFORE manual real-phone testing (Step 15 builds APK + checklist).
"""

import json
import os
from datetime import datetime

STEP_RESULT_SCHEMA = {
    "type": "object",
    "properties": {
        "step": {"type": "integer"},
        "status": {"type": "string", "enum": ["passed", "failed", "blocked"]},
        "summary": {"type": "string"},
        "checks": {"type": "array", "items": {"type": "string"}},
        "files_changed": {"type": "array", "items": {"type": "string"}},
        "blocker": {"type": "string"},
    },
    "required": ["step", "status", "summary", "checks", "files_changed", "blocker"],
}

START_STEP = int(args.get("start_step", 0)) if "args" in dir() and args else 0
END_STEP = int(args.get("end_step", 15)) if "args" in dir() and args else 15
PROMPTS_DIR = "d:/Moss/step wise prompt"
LOGS_DIR = f"{PROMPTS_DIR}/logs"
os.makedirs(LOGS_DIR, exist_ok=True)


def build_prompt(step_num: int, fix_note: str = "") -> str:
    fname = f"prompt-{step_num:02d}.md"
    fix_block = (
        f"\n\n## Retry Fix Context\nThe previous attempt failed its gate with:\n{fix_note}\n"
        "Fix ONLY the reported issue(s) and re-run the step's full quality gate.\n"
        if fix_note
        else ""
    )
    return (
        f"You are Fresh Helper for **Step {step_num}** of Oswald · Focus (Moss).\n"
        f"Workspace: `d:\\Moss`.\n\n"
        f"1. Read `d:\\Moss\\features.md`, `d:\\Moss\\ui.md`, and `d:\\Moss\\step wise prompt\\{fname}`.\n"
        f"2. Read `d:\\Moss\\step wise prompt\\PROGRESS.md` for prior status.\n"
        f"3. Execute ONLY `{fname}` — keep all in-app words warm, calm, and super simple English. "
        f"Follow `ui.md` Bright (*Morning Meadow*) & Dark (*Midnight Park*) tokens strictly.\n"
        f"4. Run the step's full Quality Gate and verify real outputs.\n"
        f"5. Write a concise summary log to `d:\\Moss\\step wise prompt\\logs\\step-{step_num:02d}.md`.\n"
        f"6. Do NOT proceed to Step {step_num + 1}. Return your exact structured JSON result via `finish`.\n"
        f"7. If a required external tool is missing (e.g. JDK 17/21 or Android SDK), return status='blocked' "
        f"with a plain-English blocker — never silently skip."
        f"{fix_block}"
    )


def update_progress_row(step_num: int, status_label: str, gate_label: str, note: str):
    path = f"{PROMPTS_DIR}/PROGRESS.md"
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8") as f:
        lines = f.readlines()
    prefix = f"| {step_num} |"
    clean_note = note.replace("\n", " ").replace("|", "/")[:90]
    new_lines = []
    for line in lines:
        if line.startswith(prefix):
            parts = [p.strip() for p in line.strip().strip("|").split("|")]
            if len(parts) >= 7:
                parts[3] = f"`{status_label}`"
                parts[4] = gate_label
                parts[6] = clean_note
                line = "| " + " | ".join(parts) + " |\n"
        new_lines.append(line)
    with open(path, "w", encoding="utf-8") as f:
        f.writelines(new_lines)


def write_fallback_log(step_num: int, result: dict):
    log_path = f"{LOGS_DIR}/step-{step_num:02d}.md"
    stamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    content = (
        f"# Step {step_num:02d} Report ({stamp})\n\n"
        f"- **Status:** `{result['status']}`\n"
        f"- **Summary:** {result['summary']}\n"
        f"- **Blocker:** {result['blocker'] or 'None'}\n\n"
        f"## Checks\n" + "\n".join(f"- {c}" for c in result["checks"]) + "\n\n"
        f"## Files Changed\n" + "\n".join(f"- `{p}`" for p in result["files_changed"]) + "\n"
    )
    with open(log_path, "w", encoding="utf-8") as f:
        f.write(content)


results = []
for step in range(START_STEP, END_STEP + 1):
    phase(f"Step {step:02d} — prompt-{step:02d}.md")
    update_progress_row(step, "RUNNING", "in progress", "Fresh helper running")
    log(f"Starting Fresh Helper for Step {step:02d}")

    res = await agent(
        build_prompt(step),
        schema=STEP_RESULT_SCHEMA,
        role=f"Fresh Helper Step {step:02d}",
    )

    # One automatic retry on code/test failure (never retry hard tool blockers)
    if res["status"] == "failed":
        log(f"Step {step:02d} failed gate — running 1 targeted fix helper")
        update_progress_row(step, "RETRYING", "fixing", res["summary"])
        fix_note = json.dumps(res, indent=2)
        res = await agent(
            build_prompt(step, fix_note=fix_note),
            schema=STEP_RESULT_SCHEMA,
            role=f"Fix Helper Step {step:02d}",
        )

    write_fallback_log(step, res)
    results.append(res)

    if res["status"] == "passed":
        update_progress_row(step, "PASSED", "PASS", res["summary"])
        log(f"Step {step:02d} PASSED: {res['summary']}")
    elif res["status"] == "blocked":
        update_progress_row(step, "BLOCKED", "WAIT", res["blocker"] or res["summary"])
        log(f"Step {step:02d} BLOCKED: {res['blocker'] or res['summary']}")
        break
    else:
        update_progress_row(step, "FAILED", "FAIL", res["summary"])
        log(f"Step {step:02d} FAILED after retry: {res['summary']}")
        break

log(f"Finished run range {START_STEP}..{END_STEP}. Completed {len(results)} step(s).")
if END_STEP == 15 and results and results[-1]["status"] == "passed":
    log("HARD STOP reached cleanly: APK ready for MANUAL real-phone test!")
