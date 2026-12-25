export function minutesToMs(minutes: number): number {
  if (!Number.isFinite(minutes) || minutes <= 0) return 0;
  return minutes * 60_000;
}

export function getRemainingMs(targetEndMs: number, nowMs: number): number {
  if (!Number.isFinite(targetEndMs) || !Number.isFinite(nowMs)) return 0;
  return Math.max(0, targetEndMs - nowMs);
}

export function getRemainingSeconds(targetEndMs: number, nowMs: number): number {
  return Math.ceil(getRemainingMs(targetEndMs, nowMs) / 1000);
}

export function getElapsedMs(totalMs: number, remainingMs: number): number {
  if (!Number.isFinite(totalMs) || totalMs <= 0) return 0;
  if (!Number.isFinite(remainingMs)) return totalMs;
  return Math.min(totalMs, Math.max(0, totalMs - remainingMs));
}

/**
 * Returns progress from 0 (just started) to 1 (complete).
 */
export function getProgress(totalMs: number, remainingMs: number): number {
  if (!Number.isFinite(totalMs) || totalMs <= 0) return 0;
  const elapsed = getElapsedMs(totalMs, remainingMs);
  return Math.min(1, Math.max(0, elapsed / totalMs));
}

/**
 * Converts elapsed milliseconds to partial-credit minutes (1 decimal place).
 */
export function getElapsedMinutes(elapsedMs: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
  return Math.round((elapsedMs / 60_000) * 10) / 10;
}

/**
 * Formats non-negative seconds as tabular `MM:SS`, or `HH:MM:SS` at >= 1 hour.
 */
export function formatClock(totalSeconds: number): string {
  const safeSeconds =
    Number.isFinite(totalSeconds) && totalSeconds > 0
      ? Math.floor(totalSeconds)
      : 0;
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  const mm = minutes < 10 ? `0${minutes}` : String(minutes);
  const ss = seconds < 10 ? `0${seconds}` : String(seconds);
  if (hours > 0) {
    const hh = hours < 10 ? `0${hours}` : String(hours);
    return `${hh}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}
