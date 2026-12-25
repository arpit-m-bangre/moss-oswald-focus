import { useEffect, useId } from 'react';
import {
  Pause,
  Play,
  Plus,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SessionMode, SoundLevels, ThemeMode } from '../types';
import { formatClock } from '../utils/timerMath';
import { SceneCanvas } from './SceneCanvas';

export interface QuietFocusProps {
  theme: ThemeMode;
  mode: SessionMode;
  intention: string;
  remainingSeconds: number;
  elapsedSeconds: number;
  progress: number;
  isPaused: boolean;
  soundLevels: SoundLevels;
  reducedMotion?: boolean;
  disableShortcuts?: boolean;
  onTogglePause: () => void;
  onFinishEarly: () => void;
  onOpenSound: () => void;
  onOpenThought: () => void;
  onOpenUrgeWait?: () => void;
}

const MODE_LABELS: Record<SessionMode, string> = {
  timer: 'deep focus',
  starter: 'just 2 minutes',
  stopwatch: 'calm stopwatch',
  mvd: 'bad-day minimum',
  urge: 'ride the urge',
};

export function formatActiveSoundLabel(soundLevels: SoundLevels): string {
  if (soundLevels.muted) return 'sound off';
  const active: string[] = [];
  if (soundLevels.rain > 0) active.push('soft rain');
  if (soundLevels.brown > 0) active.push('brown noise');
  if (soundLevels.wind > 0) active.push('wind');
  if (active.length === 0) return 'sound off';
  return active.join(' · ');
}

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return target.closest('input, textarea, select, [contenteditable="true"]') !== null;
}

/**
 * Screen 02 — Quiet Focus (Fog Clearing).
 * Minimal, guilt-free focus view with live fog-clearing diorama, right-now anchor,
 * quick Thought Box shortcut (`C`), optional 90s urge wait, and partial-credit finish.
 */
export function QuietFocus({
  theme,
  mode,
  intention,
  remainingSeconds,
  elapsedSeconds,
  progress,
  isPaused,
  soundLevels,
  reducedMotion = false,
  disableShortcuts = false,
  onTogglePause,
  onFinishEarly,
  onOpenSound,
  onOpenThought,
  onOpenUrgeWait,
}: QuietFocusProps) {
  const headingId = useId();
  const isStopwatch = mode === 'stopwatch';
  const modeLabel = MODE_LABELS[mode] ?? 'deep focus';
  const soundLabel = formatActiveSoundLabel(soundLevels);
  const soundIsOff = soundLabel === 'sound off';
  const safeProgress = clampProgress(progress);
  const clarityPercent = Math.round(safeProgress * 100);
  const displayClock = formatClock(isStopwatch ? elapsedSeconds : remainingSeconds);
  const trimmedIntention = intention.trim();

  useEffect(() => {
    if (disableShortcuts) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (event.key.toLowerCase() !== 'c') return;
      if (isTypingTarget(event.target)) return;
      event.preventDefault();
      onOpenThought();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disableShortcuts, onOpenThought]);

  return (
    <section
      aria-labelledby={headingId}
      className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-4 pt-[max(0.875rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]"
    >
      {/* Minimal header: mode label + clickable active sound pill */}
      <header className="mb-3 flex items-center justify-between gap-3">
        <h1
          id={headingId}
          className="min-w-0 truncate font-display text-[19px] font-semibold leading-tight tracking-tight text-ink"
        >
          {modeLabel}
        </h1>

        <button
          type="button"
          onClick={onOpenSound}
          aria-label={`Sound settings: ${soundLabel}`}
          className="glass-pill inline-flex min-h-touch max-w-[66%] items-center gap-1.5 rounded-pill px-3 text-[12px] font-medium text-ink transition-transform active:scale-95"
        >
          {soundIsOff ? (
            <VolumeX
              className="h-3.5 w-3.5 shrink-0 text-muted"
              aria-hidden="true"
            />
          ) : (
            <Volume2
              className="h-3.5 w-3.5 shrink-0 text-sage-text"
              aria-hidden="true"
            />
          )}
          <span className="truncate">{soundLabel}</span>
        </button>
      </header>

      {/* Main focus column */}
      <div className="flex flex-1 flex-col justify-between gap-5">
        {/* Full-width fog-clearing diorama */}
        <div className="flex flex-col gap-4">
          <SceneCanvas
            variant="focus"
            theme={theme}
            progress={safeProgress}
            reducedMotion={reducedMotion}
            aspectClassName="aspect-[4/3]"
            alt="Oswald reading softly beside a teacup and sleeping pup as the fog clears"
          />

          {/* Timer readout + quiet clarity label + right-now anchor + whisper line */}
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="timer-digits text-[13px] font-medium text-muted">
              {isStopwatch
                ? 'counting up calmly'
                : `fog clearing · ${clarityPercent}%`}
            </p>

            <div
              role="timer"
              aria-live="off"
              aria-label={
                isStopwatch
                  ? `Elapsed time ${displayClock}`
                  : `Time remaining ${displayClock}`
              }
              className="timer-digits text-[52px] font-semibold leading-none tracking-tight text-ink"
            >
              {displayClock}
            </div>

            {trimmedIntention.length > 0 && (
              <p
                className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-pill border border-border-soft px-3.5 py-1.5 text-[13px] font-medium text-ink"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
              >
                <span className="shrink-0 text-muted">Right now:</span>
                <span className="truncate">{trimmedIntention}</span>
              </p>
            )}

            <p className="mt-1 max-w-[280px] text-[14px] leading-snug text-muted">
              stay in the moment — your mind is clearing.
            </p>
          </div>
        </div>

        {/* Bottom calm controls */}
        <div className="flex flex-col items-center gap-3 pb-2">
          <div className="flex w-full items-center justify-center gap-3">
            <button
              type="button"
              onClick={onTogglePause}
              aria-pressed={isPaused}
              className="inline-flex min-h-[48px] flex-1 max-w-[210px] items-center justify-center gap-2 rounded-pill border border-border-strong bg-surface px-5 font-display text-[15px] font-semibold text-ink shadow-pill transition-transform active:scale-[0.98]"
            >
              {isPaused ? (
                <>
                  <Play className="h-4 w-4 text-sage-text" aria-hidden="true" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4 text-sage-text" aria-hidden="true" />
                  <span>Pause Focus</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenThought}
              aria-keyshortcuts="c"
              aria-label="Park a thought (shortcut C)"
              className="glass-pill inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-pill px-4 font-display text-[14px] font-semibold text-ink transition-transform active:scale-95"
            >
              <Plus className="h-4 w-4 text-sage-text" aria-hidden="true" />
              <span>Thought</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] text-muted">
            <button
              type="button"
              onClick={onFinishEarly}
              className="inline-flex min-h-touch items-center rounded-pill px-3 font-medium text-muted transition-colors hover:text-ink active:scale-95"
            >
              Finish early
            </button>

            {onOpenUrgeWait && mode !== 'urge' && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenUrgeWait}
                  className="inline-flex min-h-touch items-center gap-1.5 rounded-pill px-3 font-medium text-muted transition-colors hover:text-ink active:scale-95"
                >
                  <Timer className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                  <span>90s urge wait</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
