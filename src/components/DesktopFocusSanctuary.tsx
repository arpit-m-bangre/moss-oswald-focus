import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  Infinity as InfinityIcon,
  Minus,
  Pause,
  Play,
  Plus,
  Timer,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { COPY, STARTER_MINUTES } from '../constants';
import type { SessionMode, SoundLevels, ThemeMode } from '../types';
import { formatClock } from '../utils/timerMath';
import type { StartFocusPayload } from './ArriveSetup';
import { formatActiveSoundLabel } from './QuietFocus';
import { SceneCanvas } from './SceneCanvas';

const DESKTOP_PRESETS = [15, 25, 45, 60] as const;
const MIN_CUSTOM_MINUTES = 1;
const MAX_CUSTOM_MINUTES = 180;

export interface DesktopFocusSanctuaryProps {
  phase: 'setup' | 'focus';
  theme: ThemeMode;
  defaultMinutes: number;
  lastNextStep: string;
  mode: SessionMode;
  intention: string;
  remainingSeconds: number;
  elapsedSeconds: number;
  progress: number;
  isPaused: boolean;
  soundLevels: SoundLevels;
  reducedMotion?: boolean;
  onStart: (payload: StartFocusPayload) => void;
  onQuickStart: (payload: StartFocusPayload) => void;
  onArriveBreath: () => void;
  onBadDay?: () => void;
  onMinutesChange?: (minutes: number) => void;
  onTogglePause: () => void;
  onFinishEarly: () => void;
  onOpenSound: () => void;
  onOpenThought: () => void;
  onOpenUrgeWait?: () => void;
}

function clampMinutes(value: number): number {
  if (!Number.isFinite(value)) return 25;
  return Math.min(
    MAX_CUSTOM_MINUTES,
    Math.max(MIN_CUSTOM_MINUTES, Math.round(value)),
  );
}

function formatSetupClock(minutes: number): string {
  const safe = clampMinutes(minutes);
  const mm = safe < 10 ? `0${safe}` : String(safe);
  return `${mm}:00`;
}

/**
 * Desktop 01 (Bright) & Desktop 02 (Dark) — Quiet Focus Sanctuary.
 * Full-bleed Oswald diorama with frosted floating timer card positioned softly
 * on the left (leaving Oswald visible on the right), bottom-left sound pill,
 * and bottom-right `+ Thought` pebble (shortcut `C`).
 */
export function DesktopFocusSanctuary({
  phase,
  theme,
  defaultMinutes,
  lastNextStep,
  mode,
  intention,
  remainingSeconds,
  elapsedSeconds,
  progress,
  isPaused,
  soundLevels,
  reducedMotion = false,
  onStart,
  onQuickStart,
  onArriveBreath,
  onBadDay,
  onMinutesChange,
  onTogglePause,
  onFinishEarly,
  onOpenSound,
  onOpenThought,
  onOpenUrgeWait,
}: DesktopFocusSanctuaryProps) {
  const headingId = useId();
  const inputId = useId();

  const [selectedMinutes, setSelectedMinutes] = useState<number>(() =>
    clampMinutes(defaultMinutes),
  );
  const [isStopwatch, setIsStopwatch] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [draftIntention, setDraftIntention] = useState(lastNextStep);

  const prevDefaultRef = useRef(defaultMinutes);
  useEffect(() => {
    if (prevDefaultRef.current !== defaultMinutes) {
      prevDefaultRef.current = defaultMinutes;
      setSelectedMinutes(clampMinutes(defaultMinutes));
    }
  }, [defaultMinutes]);

  const prevNextStepRef = useRef(lastNextStep);
  useEffect(() => {
    if (prevNextStepRef.current !== lastNextStep) {
      prevNextStepRef.current = lastNextStep;
      setDraftIntention(lastNextStep);
    }
  }, [lastNextStep]);

  const isFocus = phase === 'focus';
  const safeProgress = Number.isFinite(progress)
    ? Math.min(1, Math.max(0, progress))
    : 0;
  const clarityPercent = Math.round(safeProgress * 100);
  const soundLabel = formatActiveSoundLabel(soundLevels);
  const soundIsOff = soundLabel === 'sound off';

  const commitMinutes = (minutes: number) => {
    const safe = clampMinutes(minutes);
    setSelectedMinutes(safe);
    setIsStopwatch(false);
    onMinutesChange?.(safe);
  };

  const handleStartSubmit = (event: FormEvent) => {
    event.preventDefault();
    onStart({
      mode: isStopwatch ? 'stopwatch' : 'timer',
      minutes: isStopwatch ? 0 : selectedMinutes,
      intention: draftIntention.trim(),
      energy: null,
      feltHardToStart: false,
    });
  };

  const handleQuickStart = () => {
    onQuickStart({
      mode: 'starter',
      minutes: STARTER_MINUTES,
      intention: draftIntention.trim(),
      energy: null,
      feltHardToStart: false,
    });
  };

  const displayClock = isFocus
    ? formatClock(mode === 'stopwatch' ? elapsedSeconds : remainingSeconds)
    : isStopwatch
      ? '∞'
      : formatSetupClock(selectedMinutes);

  const activeRightNow = intention.trim();

  return (
    <section
      aria-labelledby={headingId}
      className="relative min-h-[100dvh] w-full overflow-hidden"
    >
      {/* Full-bleed Oswald diorama */}
      <div className="fixed inset-0 z-0">
        <SceneCanvas
          variant={isFocus ? 'focus' : 'setup'}
          theme={theme}
          progress={isFocus ? safeProgress : 0.42}
          reducedMotion={reducedMotion}
          rounded={false}
          aspectClassName="h-full w-full"
          className="h-full w-full border-0 shadow-none"
          alt="Oswald reading softly beside his teacup and sleeping pup in a peaceful meadow"
        />
      </div>

      {/* Subtle left-side scrim so the floating glass card reads clearly in both themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(90deg, rgba(15, 21, 23, 0.56) 0%, rgba(15, 21, 23, 0.18) 48%, rgba(15, 21, 23, 0.04) 100%)'
              : 'linear-gradient(90deg, rgba(236, 239, 233, 0.52) 0%, rgba(236, 239, 233, 0.14) 48%, rgba(236, 239, 233, 0) 100%)',
        }}
      />

      {/* Centered max-w container holding the left floating timer card */}
      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-[1240px] flex-col justify-between px-6 pb-7 pt-24">
        <div className="flex flex-1 items-center">
          <div className="glass-surface w-full max-w-[400px] rounded-card p-6 lg:max-w-[420px] lg:p-7">
            <h1 id={headingId} className="sr-only">
              {isFocus ? 'Quiet Focus Sanctuary' : 'Oswald Focus Sanctuary'}
            </h1>

            {isFocus ? (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="timer-digits text-[13px] font-medium text-muted">
                    {mode === 'stopwatch'
                      ? 'counting up calmly'
                      : `fog clearing · ${clarityPercent}%`}
                  </p>
                  {isPaused && (
                    <span
                      className="rounded-pill px-2.5 py-0.5 text-[12px] font-semibold text-ink"
                      style={{ backgroundColor: 'var(--accent-gold)', color: 'var(--text-on-gold)' }}
                    >
                      paused
                    </span>
                  )}
                </div>

                {/* Soft linear fog-clearing bar */}
                {mode !== 'stopwatch' && (
                  <div
                    role="progressbar"
                    aria-label="Fog clearing progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={clarityPercent}
                    className="h-1.5 w-full overflow-hidden rounded-pill border border-border-soft"
                    style={{ backgroundColor: 'var(--bg-canvas)' }}
                  >
                    <div
                      className={`h-full rounded-pill bg-sage ${
                        reducedMotion
                          ? ''
                          : 'transition-[width] duration-500 ease-out'
                      }`}
                      style={{ width: `${clarityPercent}%` }}
                    />
                  </div>
                )}

                <div
                  role="timer"
                  aria-live="off"
                  aria-label={
                    mode === 'stopwatch'
                      ? `Elapsed time ${displayClock}`
                      : `Time remaining ${displayClock}`
                  }
                  className="timer-digits text-center text-[68px] font-medium leading-none tracking-tight text-ink lg:text-[72px]"
                >
                  {displayClock}
                </div>

                {activeRightNow.length > 0 && (
                  <div
                    className="rounded-inner border border-border-soft px-4 py-2.5 text-[13px] font-medium text-ink"
                    style={{ backgroundColor: 'var(--bg-surface-soft)' }}
                  >
                    <span className="text-muted">Right now: </span>
                    <span className="break-words">{activeRightNow}</span>
                  </div>
                )}

                <p className="text-center text-[13px] text-muted">
                  stay in the moment — your mind is clearing.
                </p>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onTogglePause}
                    aria-pressed={isPaused}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-pill bg-sage px-5 font-display text-[15px] font-semibold text-on-sage shadow-pill transition-transform active:scale-[0.98]"
                  >
                    {isPaused ? (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>Resume Focus</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>Pause Focus</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onFinishEarly}
                    className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-pill border border-border-strong bg-surface px-4 font-display text-[13px] font-semibold text-ink transition-transform active:scale-95"
                  >
                    Finish
                  </button>
                </div>

                <div className="flex items-center justify-center gap-3 text-[12px] text-muted">
                  <button
                    type="button"
                    onClick={onArriveBreath}
                    className="inline-flex min-h-touch items-center gap-1.5 rounded-pill px-2.5 font-medium hover:text-ink active:scale-95"
                  >
                    <Wind className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                    <span>Breath 30s</span>
                  </button>

                  {onOpenUrgeWait && mode !== 'urge' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={onOpenUrgeWait}
                        className="inline-flex min-h-touch items-center gap-1.5 rounded-pill px-2.5 font-medium hover:text-ink active:scale-95"
                      >
                        <Timer className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                        <span>90s urge wait</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleStartSubmit} className="flex flex-col gap-4">
                <div className="text-center">
                  <p className="text-[13px] font-medium text-muted">
                    help oswald clear the fog
                  </p>
                  <div
                    aria-live="polite"
                    className="timer-digits mt-2 text-[68px] font-medium leading-none tracking-tight text-ink lg:text-[72px]"
                  >
                    {displayClock}
                  </div>
                </div>

                {/* Preset duration chips */}
                <div
                  role="group"
                  aria-label="Desktop timer presets"
                  className="grid grid-cols-6 gap-1.5"
                >
                  {DESKTOP_PRESETS.map((minutes) => {
                    const active =
                      !isStopwatch && !customOpen && selectedMinutes === minutes;
                    return (
                      <button
                        key={minutes}
                        type="button"
                        onClick={() => {
                          setCustomOpen(false);
                          commitMinutes(minutes);
                        }}
                        aria-pressed={active}
                        className={`timer-digits flex min-h-touch items-center justify-center rounded-pill border text-[13px] font-semibold transition-all active:scale-95 ${
                          active
                            ? 'border-transparent bg-sky-fill text-on-sky shadow-pill dark:bg-sage dark:text-on-sage'
                            : 'border-border-soft bg-surface text-ink hover:border-border-strong'
                        }`}
                      >
                        {minutes}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setIsStopwatch(false);
                      setCustomOpen((prev) => !prev);
                    }}
                    aria-pressed={customOpen}
                    className={`flex min-h-touch items-center justify-center rounded-pill border px-1 text-[12px] font-medium transition-all active:scale-95 ${
                      customOpen
                        ? 'border-transparent bg-sky-fill text-on-sky shadow-pill dark:bg-sage dark:text-on-sage'
                        : 'border-border-soft bg-surface text-ink hover:border-border-strong'
                    }`}
                  >
                    Custom
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCustomOpen(false);
                      setIsStopwatch(true);
                    }}
                    aria-pressed={isStopwatch}
                    aria-label="Stopwatch mode"
                    className={`flex min-h-touch items-center justify-center rounded-pill border transition-all active:scale-95 ${
                      isStopwatch
                        ? 'border-transparent bg-sky-fill text-on-sky shadow-pill dark:bg-sage dark:text-on-sage'
                        : 'border-border-soft bg-surface text-ink hover:border-border-strong'
                    }`}
                  >
                    <InfinityIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {customOpen && (
                  <div
                    className="flex items-center justify-between gap-2 rounded-inner border border-border-soft px-3 py-2"
                    style={{ backgroundColor: 'var(--bg-surface-soft)' }}
                  >
                    <span className="text-[13px] font-medium text-muted">
                      Minutes
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => commitMinutes(selectedMinutes - 1)}
                        aria-label="Decrease minutes"
                        className="flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill border border-border-soft bg-surface text-ink active:scale-95"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="timer-digits w-10 text-center text-[15px] font-semibold text-ink">
                        {selectedMinutes}
                      </span>
                      <button
                        type="button"
                        onClick={() => commitMinutes(selectedMinutes + 1)}
                        aria-label="Increase minutes"
                        className="flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill border border-border-soft bg-surface text-ink active:scale-95"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="relative flex items-center">
                  <label htmlFor={inputId} className="sr-only">
                    Right now: one small step
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    value={draftIntention}
                    onChange={(event) => setDraftIntention(event.target.value)}
                    placeholder={COPY.oneStepPlaceholder}
                    maxLength={120}
                    autoComplete="off"
                    className="min-h-[44px] w-full rounded-inner border border-border-soft bg-surface py-2 pl-4 pr-11 text-[14px] text-ink placeholder:text-muted focus:border-border-strong"
                  />
                  {draftIntention.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDraftIntention('')}
                      aria-label="Clear step"
                      className="absolute right-0.5 flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill text-muted hover:text-ink"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="flex min-h-[48px] w-full items-center justify-center rounded-pill bg-sage px-6 font-display text-[16px] font-semibold text-on-sage shadow-pill transition-transform active:scale-[0.98]"
                >
                  Start Focus
                </button>

                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0 text-[12px] text-muted">
                  <button
                    type="button"
                    onClick={handleQuickStart}
                    className="inline-flex min-h-touch items-center gap-1 rounded-pill px-2 font-medium hover:text-ink active:scale-95"
                  >
                    <Zap className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                    <span>2m quick start</span>
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onArriveBreath}
                    className="inline-flex min-h-touch items-center gap-1 rounded-pill px-2 font-medium hover:text-ink active:scale-95"
                  >
                    <Wind className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                    <span>30s arrive breath</span>
                  </button>
                  {onBadDay && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={onBadDay}
                        className="inline-flex min-h-touch items-center rounded-pill px-2 font-medium hover:text-ink active:scale-95"
                      >
                        Bad day? 3m
                      </button>
                    </>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Bottom corner pebbles: Sound (left) + Thought Box (right) */}
        <div className="flex items-center justify-between gap-4 pt-4">
          <button
            type="button"
            onClick={onOpenSound}
            aria-label={`Ambient sound: ${soundLabel}`}
            className="glass-pill inline-flex min-h-touch max-w-[360px] items-center gap-2 rounded-pill px-4 text-[13px] font-medium text-ink transition-transform active:scale-95"
          >
            {soundIsOff ? (
              <VolumeX className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            ) : (
              <Volume2
                className="h-4 w-4 shrink-0 text-sage-text"
                aria-hidden="true"
              />
            )}
            <span className="truncate">{soundLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenThought}
            aria-keyshortcuts="c"
            aria-label="Add a thought (shortcut C)"
            className="glass-pill inline-flex min-h-touch shrink-0 items-center gap-1.5 rounded-pill px-4 font-display text-[13px] font-semibold text-ink transition-transform active:scale-95"
          >
            <Plus className="h-4 w-4 text-sage-text" aria-hidden="true" />
            <span>Thought</span>
            <kbd
              className="ml-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-muted"
              style={{ backgroundColor: 'var(--bg-surface-soft)' }}
            >
              C
            </kbd>
          </button>
        </div>
      </div>
    </section>
  );
}
