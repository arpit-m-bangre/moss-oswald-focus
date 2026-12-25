import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Bell, BellOff, Feather, Volume2, VolumeX } from 'lucide-react';
import {
  ARRIVE_BREATH_SECONDS,
  BREATH_MODE_IDS,
  BREATH_PATTERNS,
  COPY,
  MVD_MINUTES,
  URGE_WAIT_SECONDS,
} from '../constants';
import {
  useBreathCycle,
  type BreathPhase,
  type BreathPhaseInfo,
} from '../hooks/useBreathCycle';
import { useMediaQuery } from '../hooks/useMediaQuery';
import type { BreathMode, SoundLevels, ThemeMode } from '../types';
import { formatClock } from '../utils/timerMath';
import { sanitizeSvgId } from './assetCache';
import { formatActiveSoundLabel } from './QuietFocus';
import { SceneCanvas } from './SceneCanvas';

export type BreathPurpose = 'arrive' | 'break' | 'urge' | 'mvd';

export interface BreathCompleteResult {
  purpose: BreathPurpose;
  elapsedSeconds: number;
  completed: boolean;
}

export interface MindfulBreathProps {
  theme: ThemeMode;
  purpose: BreathPurpose;
  breathMode: BreathMode;
  onBreathModeChange: (mode: BreathMode) => void;
  durationSeconds?: number;
  reducedMotion?: boolean;
  cuesEnabled?: boolean;
  onToggleCues?: (enabled: boolean) => void;
  onCueChange?: (phase: BreathPhase, info: BreathPhaseInfo) => void;
  onComplete: (result: BreathCompleteResult) => void;
  onSkip: () => void;
  onBadDay?: () => void;
  primaryLabel?: string;
  soundLevels?: SoundLevels;
  defaultMinutes?: number;
  onOpenSound?: () => void;
}

const DEFAULT_DURATIONS: Record<BreathPurpose, number> = {
  arrive: ARRIVE_BREATH_SECONDS,
  break: 5 * 60,
  urge: URGE_WAIT_SECONDS,
  mvd: MVD_MINUTES * 60,
};

const PURPOSE_COPY: Record<
  BreathPurpose,
  { title: string; subtitle: string; primaryLabel: string }
> = {
  arrive: {
    title: 'take a breath',
    subtitle: 'Settle in gently with Oswald before you begin.',
    primaryLabel: 'Start Focus',
  },
  break: {
    title: 'take a breath',
    subtitle: 'Rest your eyes and let your shoulders drop.',
    primaryLabel: 'Resume',
  },
  urge: {
    title: 'ride the urge',
    subtitle: 'Wait 90 sec with Oswald — most urges pass.',
    primaryLabel: 'Done',
  },
  mvd: {
    title: 'easy 3-minute reset',
    subtitle: COPY.badDayRule,
    primaryLabel: 'Done',
  },
};

const PHASE_ORDER: readonly BreathPhase[] = ['inhale', 'hold', 'exhale'];
const RING_RADIUS = 132;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const BUBBLE_MIN_SCALE = 0.92;
const BUBBLE_MAX_SCALE = 1.08;
const COUNTDOWN_TICK_MS = 200;

export function getDefaultBreathDuration(purpose: BreathPurpose): number {
  return DEFAULT_DURATIONS[purpose];
}

export function getBreathPhaseCue(mode: BreathMode, phase: BreathPhase): string {
  if (mode === 'stress') {
    if (phase === 'inhale') return 'Breathe in';
    if (phase === 'hold') return 'Tiny top-up';
    return 'Long sigh out';
  }
  const pattern = BREATH_PATTERNS.calm;
  if (phase === 'inhale') return `Inhale · ${pattern.inhaleSec}s`;
  if (phase === 'hold') return `Hold · ${pattern.holdSec}s`;
  return `Exhale · ${pattern.exhaleSec}s`;
}

/**
 * Computes a gentle GPU-friendly bubble scale curve synced to the breath phase.
 */
export function getBubbleScale(
  phase: BreathPhase,
  phaseProgress: number,
): number {
  const t = Number.isFinite(phaseProgress)
    ? Math.min(1, Math.max(0, phaseProgress))
    : 0;
  const eased = (1 - Math.cos(Math.PI * t)) / 2;
  const span = BUBBLE_MAX_SCALE - BUBBLE_MIN_SCALE;

  if (phase === 'inhale') return BUBBLE_MIN_SCALE + eased * span;
  if (phase === 'hold') return BUBBLE_MAX_SCALE;
  return BUBBLE_MAX_SCALE - eased * span;
}

function normalizeDurationSeconds(
  purpose: BreathPurpose,
  durationSeconds?: number,
): number {
  if (typeof durationSeconds === 'number' && Number.isFinite(durationSeconds)) {
    return Math.max(1, Math.round(durationSeconds));
  }
  return DEFAULT_DURATIONS[purpose];
}

/**
 * Screen 03 — Mindful Breath, Quick Stress Breath, 90s Urge Wait & Bad-Day Reset.
 * Calm frosted-glass breathing bubble synced to `useBreathCycle`, with a clean
 * circular SVG progress ring fallback when `reducedMotion` is enabled.
 */
export function MindfulBreath({
  theme,
  purpose,
  breathMode,
  onBreathModeChange,
  durationSeconds,
  reducedMotion = false,
  cuesEnabled,
  onToggleCues,
  onCueChange,
  onComplete,
  onSkip,
  onBadDay,
  primaryLabel,
  soundLevels,
  defaultMinutes = 25,
  onOpenSound,
}: MindfulBreathProps) {
  const isDark = theme === 'dark';
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const headingId = useId();
  const ringGradientId = sanitizeSvgId(useId());

  const totalSeconds = normalizeDurationSeconds(purpose, durationSeconds);
  const totalMs = totalSeconds * 1000;

  const [internalCues, setInternalCues] = useState<boolean>(true);
  const activeCues = cuesEnabled !== undefined ? cuesEnabled : internalCues;

  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);

  const startMsRef = useRef<number>(Date.now());
  const completedRef = useRef<boolean>(false);
  const cuesEnabledRef = useRef<boolean>(activeCues);
  const onCueChangeRef = useRef(onCueChange);
  const onCompleteRef = useRef(onComplete);

  cuesEnabledRef.current = activeCues;
  onCueChangeRef.current = onCueChange;
  onCompleteRef.current = onComplete;

  // Reset countdown cleanly if purpose or total duration changes.
  useEffect(() => {
    startMsRef.current = Date.now();
    completedRef.current = false;
    setElapsedMs(0);
    setFinished(false);

    const timerId = window.setInterval(() => {
      const nextElapsed = Math.max(0, Date.now() - startMsRef.current);
      if (nextElapsed >= totalMs) {
        setElapsedMs(totalMs);
        setFinished(true);
        window.clearInterval(timerId);
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current({
            purpose,
            elapsedSeconds: totalSeconds,
            completed: true,
          });
        }
        return;
      }
      setElapsedMs(nextElapsed);
    }, COUNTDOWN_TICK_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [purpose, totalMs, totalSeconds]);

  const handlePhaseChange = useCallback(
    (phase: BreathPhase, info: BreathPhaseInfo) => {
      if (!cuesEnabledRef.current) return;
      onCueChangeRef.current?.(phase, info);
    },
    [],
  );

  const breath = useBreathCycle({
    mode: breathMode,
    running: !finished,
    onPhaseChange: handlePhaseChange,
  });

  const remainingSeconds = finished
    ? 0
    : Math.max(0, Math.ceil((totalMs - elapsedMs) / 1000));
  const sessionProgress = totalMs > 0 ? Math.min(1, Math.max(0, elapsedMs / totalMs)) : 0;

  const bubbleScale = useMemo(
    () =>
      reducedMotion || finished
        ? 1
        : getBubbleScale(breath.phase, breath.phaseProgress),
    [breath.phase, breath.phaseProgress, finished, reducedMotion],
  );

  const haloOpacity = useMemo(() => {
    if (reducedMotion || finished) return 0.72;
    if (breath.phase === 'hold') return 0.96;
    if (breath.phase === 'inhale') return 0.68 + breath.phaseProgress * 0.24;
    return 0.92 - breath.phaseProgress * 0.24;
  }, [breath.phase, breath.phaseProgress, finished, reducedMotion]);

  const ringStrokeOffset = RING_CIRCUMFERENCE * (1 - sessionProgress);
  const pattern = BREATH_PATTERNS[breathMode];
  const copy = PURPOSE_COPY[purpose];
  const resolvedPrimaryLabel = primaryLabel ?? copy.primaryLabel;
  const phaseCue = finished
    ? 'Gentle breath complete'
    : getBreathPhaseCue(breathMode, breath.phase);

  const handleToggleCues = () => {
    const next = !activeCues;
    if (cuesEnabled === undefined) {
      setInternalCues(next);
    }
    onToggleCues?.(next);
  };

  const handlePrimaryAction = () => {
    if (completedRef.current) {
      return;
    }
    completedRef.current = true;
    const elapsedSeconds = Math.min(
      totalSeconds,
      Math.max(0, Math.round(elapsedMs / 1000)),
    );
    onCompleteRef.current({
      purpose,
      elapsedSeconds,
      completed: finished || elapsedSeconds >= totalSeconds,
    });
  };

  const getDotActiveColor = (phase: BreathPhase): string => {
    if (phase === 'hold') return 'var(--accent-gold)';
    if (phase === 'exhale') return 'var(--accent-sage)';
    return 'var(--accent-sky)';
  };

  return (
    <section
      aria-labelledby={headingId}
      className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-4 pt-[max(0.875rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] md:max-w-[1240px] md:px-6 md:pt-24 md:pb-8"
    >
      {/* Clean header */}
      <header className="mb-3 text-center">
        <h1
          id={headingId}
          className="font-display text-[22px] font-semibold leading-tight tracking-tight text-ink"
        >
          {copy.title}
        </h1>
        <p className="mt-1 text-[14px] leading-snug text-muted">
          {copy.subtitle}
        </p>
      </header>

      {/* Breath pattern toggle pills */}
      <div
        role="group"
        aria-label="Breath pattern"
        className="glass-pill mx-auto mb-4 inline-flex items-center gap-1 rounded-pill p-1"
      >
        {BREATH_MODE_IDS.map((id) => {
          const active = breathMode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onBreathModeChange(id)}
              aria-pressed={active}
              className={`min-h-touch rounded-pill px-4 font-display text-[13px] font-semibold transition-colors active:scale-95 ${
                active
                  ? 'bg-sage text-on-sage shadow-pill'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {BREATH_PATTERNS[id].label}
            </button>
          );
        })}
      </div>

      {/* Main serene breathing stage */}
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-1">
        {/* Frosted-glass breathing bubble (or calm circular SVG progress ring when reducedMotion is ON) */}
        <div
          data-testid="breath-bubble"
          data-motion={reducedMotion ? 'reduced' : 'animated'}
          data-phase={breath.phase}
          className="relative flex h-[284px] w-[284px] shrink-0 items-center justify-center"
        >
          {reducedMotion ? (
            <>
              {/* Static circular SVG progress ring for reduced motion */}
              <svg
                viewBox="0 0 284 284"
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                role="progressbar"
                aria-label="Breath progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(sessionProgress * 100)}
              >
                <defs>
                  <linearGradient
                    id={`breath-ring-${ringGradientId}`}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor={isDark ? 'var(--accent-sage)' : 'var(--accent-sky)'}
                    />
                    <stop
                      offset="100%"
                      stopColor={isDark ? 'var(--accent-gold)' : 'var(--accent-sage)'}
                    />
                  </linearGradient>
                </defs>
                <circle
                  cx="142"
                  cy="142"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="6"
                />
                <circle
                  cx="142"
                  cy="142"
                  r={RING_RADIUS}
                  fill="none"
                  stroke={`url(#breath-ring-${ringGradientId})`}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={ringStrokeOffset}
                />
              </svg>

              {/* Static frosted frame */}
              <div
                className="relative h-[238px] w-[238px] overflow-hidden rounded-pill border border-border-strong p-2 shadow-soft"
                style={{ backgroundColor: 'var(--bg-glass)' }}
              >
                <div className="h-full w-full overflow-hidden rounded-pill">
                  <SceneCanvas
                    variant="breath"
                    theme={theme}
                    progress={sessionProgress}
                    reducedMotion
                    aspectClassName="aspect-square"
                    rounded={false}
                    alt="Oswald breathing softly beneath a rounded sage tree"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Soft outer ambient breath halo (GPU transform + opacity only) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-pill"
                style={{
                  backgroundColor: 'var(--glow-breath)',
                  opacity: haloOpacity,
                  transform: `scale(${(bubbleScale * 1.04).toFixed(4)}) translate3d(0, 0, 0)`,
                  willChange: 'transform, opacity',
                }}
              />

              {/* Translucent frosted-glass breathing bubble */}
              <div
                data-testid="breath-bubble-shell"
                className="relative flex h-[252px] w-[252px] items-center justify-center rounded-pill border border-border-strong p-2.5 shadow-soft"
                style={{
                  backgroundColor: 'var(--bg-glass)',
                  backdropFilter: 'blur(var(--glass-blur))',
                  WebkitBackdropFilter: 'blur(var(--glass-blur))',
                  transform: `scale(${bubbleScale.toFixed(4)}) translate3d(0, 0, 0)`,
                  willChange: 'transform',
                }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-pill border border-border-soft">
                  <SceneCanvas
                    variant="breath"
                    theme={theme}
                    progress={sessionProgress}
                    reducedMotion={false}
                    aspectClassName="aspect-square"
                    rounded={false}
                    alt="Oswald breathing softly beneath a rounded sage tree"
                  />
                  {/* Soft pearlescent glass rim sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-pill"
                    style={{
                      background: isDark
                        ? 'radial-gradient(circle at 32% 24%, rgba(232, 236, 230, 0.14) 0%, rgba(232, 236, 230, 0) 58%)'
                        : 'radial-gradient(circle at 32% 24%, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0) 58%)',
                    }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Phase cue & subtle cycle dots */}
        <div className="flex flex-col items-center gap-2 text-center">
          <p
            aria-live="polite"
            className="font-display text-[22px] font-semibold leading-tight tracking-tight text-ink"
          >
            {phaseCue}
          </p>

          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-2.5"
          >
            {PHASE_ORDER.map((stepPhase) => {
              const active = !finished && breath.phase === stepPhase;
              return (
                <span
                  key={stepPhase}
                  className="h-2.5 w-2.5 rounded-pill transition-opacity duration-300"
                  style={{
                    backgroundColor: active
                      ? getDotActiveColor(stepPhase)
                      : 'var(--border-strong)',
                    opacity: active ? 1 : 0.55,
                    transform:
                      !reducedMotion && active
                        ? 'scale(1.25) translate3d(0, 0, 0)'
                        : 'scale(1) translate3d(0, 0, 0)',
                  }}
                />
              );
            })}
          </div>

          <p className="text-[12px] font-medium text-muted">
            {pattern.summary}
          </p>
        </div>

        {/* Crisp tabular countdown & eyes-closed cue toggle */}
        <div className="flex flex-col items-center gap-2.5">
          <div
            role="timer"
            aria-live="off"
            aria-label={`Time remaining ${formatClock(remainingSeconds)}`}
            className="timer-digits text-[42px] font-semibold leading-none tracking-tight text-ink"
          >
            {formatClock(remainingSeconds)}
          </div>

          <button
            type="button"
            onClick={handleToggleCues}
            aria-pressed={activeCues}
            className="inline-flex min-h-touch items-center gap-2 rounded-pill border border-border-soft px-4 text-[13px] font-medium text-ink transition-colors active:scale-95"
            style={{
              backgroundColor: activeCues
                ? 'var(--bg-sage-soft)'
                : 'var(--bg-surface-soft)',
            }}
          >
            {activeCues ? (
              <Bell className="h-4 w-4 text-sage-text" aria-hidden="true" />
            ) : (
              <BellOff className="h-4 w-4 text-muted" aria-hidden="true" />
            )}
            <span>{activeCues ? 'Soft chime & buzz' : 'Cues muted'}</span>
          </button>
        </div>
      </div>

      {/* Bottom warm dawn-gold pill + quiet secondary links */}
      <div className="mt-4 flex flex-col items-center gap-2 md:mx-auto md:w-full md:max-w-[360px]">
        <button
          type="button"
          onClick={handlePrimaryAction}
          className="flex min-h-[52px] w-full items-center justify-center rounded-pill px-6 font-display text-[16px] font-semibold tracking-tight shadow-pill transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--accent-gold)',
            color: 'var(--text-on-gold)',
          }}
        >
          {resolvedPrimaryLabel}
        </button>

        {!isDesktop && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-[13px] text-muted">
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex min-h-touch items-center rounded-pill px-3 font-medium text-muted transition-colors hover:text-ink active:scale-95"
            >
              or skip breath
            </button>

            {purpose === 'arrive' && onBadDay && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onBadDay}
                  className="inline-flex min-h-touch items-center gap-1.5 rounded-pill px-3 font-medium text-muted transition-colors hover:text-ink active:scale-95"
                >
                  <Feather className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                  <span>Bad day? Just 3 min</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Desktop 05 bottom corners: quick sound pills (left) + quiet skip link (right) */}
      {isDesktop && (
        <div className="mt-6 flex w-full items-center justify-between gap-4">
          <div>
            {soundLevels && onOpenSound && (() => {
              const label = formatActiveSoundLabel(soundLevels);
              const muted = label === 'sound off';
              return (
                <button
                  type="button"
                  onClick={onOpenSound}
                  aria-label={`Sound settings: ${label}`}
                  className="glass-pill inline-flex min-h-touch items-center gap-2 rounded-pill px-4 text-[13px] font-medium text-ink transition-transform active:scale-95"
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4 text-muted" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-sage-text" aria-hidden="true" />
                  )}
                  <span>{label}</span>
                </button>
              );
            })()}
          </div>

          <button
            type="button"
            onClick={onSkip}
            className="inline-flex min-h-touch items-center rounded-pill px-3 text-[13px] font-medium text-muted transition-colors hover:text-ink active:scale-95"
          >
            {purpose === 'arrive'
              ? `Skip breath → Start ${defaultMinutes}m`
              : 'or skip breath'}
          </button>
        </div>
      )}
    </section>
  );
}
