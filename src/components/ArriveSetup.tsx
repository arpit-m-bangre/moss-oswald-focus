import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Clock,
  Infinity as InfinityIcon,
  Minus,
  Moon,
  Plus,
  SlidersHorizontal,
  Sun,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  COPY,
  ENERGY_MINUTES,
  STARTER_MINUTES,
} from '../constants';
import type { EnergyLevel, SessionMode, ThemeMode } from '../types';
import { BowlerLogo } from './BowlerLogo';
import { SceneCanvas } from './SceneCanvas';
import { sanitizeSvgId } from './assetCache';

const SETUP_PRESETS = [15, 25, 45, 60] as const;
const MIN_CUSTOM_MINUTES = 1;
const MAX_CUSTOM_MINUTES = 180;
const DIAL_RADIUS = 58;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;
const DIAL_MAX_ARC_MINUTES = 60;

const SETUP_ENERGY_OPTIONS: readonly {
  id: EnergyLevel;
  label: string;
  minutes: number;
}[] = [
  { id: 'heavy', label: 'Very foggy', minutes: ENERGY_MINUTES.heavy },
  { id: 'cloudy', label: 'A little', minutes: ENERGY_MINUTES.cloudy },
  { id: 'clear', label: 'Clear', minutes: ENERGY_MINUTES.clear },
];

const ENERGY_PREVIEW_CLARITY: Record<EnergyLevel, number> = {
  heavy: 0.16,
  cloudy: 0.36,
  clear: 0.56,
};

export interface StartFocusPayload {
  mode: SessionMode;
  minutes: number;
  intention: string;
  energy: EnergyLevel | null;
  feltHardToStart: boolean;
}

export interface ArriveSetupProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  defaultMinutes: number;
  lastNextStep: string;
  reducedMotion?: boolean;
  onStart: (payload: StartFocusPayload) => void;
  onQuickStart: (payload: StartFocusPayload) => void;
  onArriveBreath: () => void;
  onBadDay?: () => void;
  onMinutesChange?: (minutes: number) => void;
}

function clampMinutes(value: number): number {
  if (!Number.isFinite(value)) return 25;
  return Math.min(
    MAX_CUSTOM_MINUTES,
    Math.max(MIN_CUSTOM_MINUTES, Math.round(value)),
  );
}

function formatDialClock(minutes: number): string {
  const safe = clampMinutes(minutes);
  const mm = safe < 10 ? `0${safe}` : String(safe);
  return `${mm}:00`;
}

/**
 * Screen 01 — Arrive & Setup (Morning Meadow & Midnight Park).
 * Zero-friction calm setup matching `oswald_moss_3d_8k` Screen 01.
 */
export function ArriveSetup({
  theme,
  onToggleTheme,
  defaultMinutes,
  lastNextStep,
  reducedMotion = false,
  onStart,
  onQuickStart,
  onArriveBreath,
  onBadDay,
  onMinutesChange,
}: ArriveSetupProps) {
  const isDark = theme === 'dark';
  const headingId = useId();
  const inputId = useId();
  const customInputId = useId();
  const dialGradientId = sanitizeSvgId(useId());

  const initialMinutes = clampMinutes(defaultMinutes);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(initialMinutes);
  const [isStopwatch, setIsStopwatch] = useState<boolean>(false);
  const [customOpen, setCustomOpen] = useState<boolean>(false);
  const [customText, setCustomText] = useState<string>(String(initialMinutes));
  const [energy, setEnergy] = useState<EnergyLevel | null>(null);
  const [intention, setIntention] = useState<string>(lastNextStep);
  const [feltHardToStart, setFeltHardToStart] = useState<boolean>(false);

  const prevLastNextStepRef = useRef<string>(lastNextStep);
  useEffect(() => {
    if (prevLastNextStepRef.current !== lastNextStep) {
      prevLastNextStepRef.current = lastNextStep;
      setIntention(lastNextStep);
    }
  }, [lastNextStep]);

  const commitMinutes = (minutes: number) => {
    const safe = clampMinutes(minutes);
    setSelectedMinutes(safe);
    setCustomText(String(safe));
    setIsStopwatch(false);
    onMinutesChange?.(safe);
  };

  const handleSelectEnergy = (level: EnergyLevel) => {
    if (energy === level) {
      setEnergy(null);
      return;
    }
    const targetMinutes = ENERGY_MINUTES[level];
    setEnergy(level);
    setCustomOpen(false);
    commitMinutes(targetMinutes);
  };

  const handleSelectPreset = (minutes: number) => {
    setCustomOpen(false);
    setEnergy(null);
    commitMinutes(minutes);
  };

  const handleToggleCustom = () => {
    setEnergy(null);
    setIsStopwatch(false);
    setCustomText(String(selectedMinutes));
    setCustomOpen((prev) => !prev);
  };

  const handleSelectStopwatch = () => {
    setEnergy(null);
    setCustomOpen(false);
    setIsStopwatch(true);
  };

  const handleStepCustom = (delta: number) => {
    setEnergy(null);
    commitMinutes(selectedMinutes + delta);
  };

  const handleCustomInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setCustomText(raw);
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= MIN_CUSTOM_MINUTES && parsed <= MAX_CUSTOM_MINUTES) {
      setSelectedMinutes(parsed);
      setIsStopwatch(false);
      onMinutesChange?.(parsed);
    }
  };

  const handleCustomInputBlur = () => {
    const parsed = Number.parseInt(customText, 10);
    commitMinutes(Number.isFinite(parsed) ? parsed : selectedMinutes);
  };

  const buildPayload = (mode: SessionMode, minutes: number): StartFocusPayload => ({
    mode,
    minutes,
    intention: intention.trim(),
    energy,
    feltHardToStart,
  });

  const handleStart = (event?: FormEvent) => {
    if (event) event.preventDefault();
    if (isStopwatch) {
      onStart(buildPayload('stopwatch', 0));
      return;
    }
    const parsedCustom = Number.parseInt(customText, 10);
    const activeMinutes =
      customOpen && Number.isFinite(parsedCustom)
        ? clampMinutes(parsedCustom)
        : selectedMinutes;
    onStart(buildPayload('timer', activeMinutes));
  };

  const handleQuickStart = () => {
    onQuickStart(buildPayload('starter', STARTER_MINUTES));
  };

  const isPresetActive = (preset: number) =>
    !isStopwatch && !customOpen && selectedMinutes === preset;
  const isCustomActive =
    !isStopwatch &&
    (customOpen ||
      (!(SETUP_PRESETS as readonly number[]).includes(selectedMinutes) &&
        !(energy !== null && ENERGY_MINUTES[energy] === selectedMinutes)));

  const dialRatio = isStopwatch
    ? 1
    : Math.min(1, Math.max(0.05, selectedMinutes / DIAL_MAX_ARC_MINUTES));
  const strokeDashoffset = DIAL_CIRCUMFERENCE * (1 - dialRatio);

  const previewClarity = energy !== null ? ENERGY_PREVIEW_CLARITY[energy] : 0.32;
  const dialLabel = isStopwatch
    ? 'Stopwatch mode'
    : `${selectedMinutes} minutes selected`;

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-4 pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)]"
    >
      {/* Top header */}
      <header className="mb-2 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill border border-border-soft"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <BowlerLogo size={28} theme={theme} />
          </div>
          <div className="min-w-0">
            <h1
              id={headingId}
              className="font-display text-[19px] font-semibold leading-tight tracking-tight text-ink"
            >
              oswald · focus
            </h1>
            <p className="truncate text-[12px] text-muted">
              help oswald clear the fog
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to bright mode' : 'Switch to dark mode'}
          aria-pressed={isDark}
          className="glass-pill flex h-11 w-11 min-h-touch min-w-touch shrink-0 items-center justify-center rounded-pill text-ink transition-transform active:scale-95"
        >
          {isDark ? (
            <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </button>
      </header>

      <form onSubmit={handleStart} className="flex flex-1 flex-col gap-2.5">
        {/* Soft Oswald setup diorama */}
        <SceneCanvas
          variant="setup"
          theme={theme}
          progress={previewClarity}
          reducedMotion={reducedMotion}
          aspectClassName="aspect-[2/1] max-h-[144px] min-[390px]:max-h-[176px]"
          alt="Oswald and his sleepy pup sitting on a misty moss hill"
        />

        {/* Optional 1-tap Fog Energy Check pills */}
        <div
          role="group"
          aria-label="How foggy do you feel?"
          className="grid grid-cols-3 gap-2"
        >
          {SETUP_ENERGY_OPTIONS.map((option) => {
            const active = energy === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectEnergy(option.id)}
                aria-pressed={active}
                className={`flex min-h-touch flex-col items-center justify-center rounded-pill border px-2 py-1.5 text-center transition-[transform,background-color,border-color,color,box-shadow] active:scale-95 ${
                  active
                    ? 'border-transparent bg-sage text-on-sage shadow-pill'
                    : 'border-border-soft bg-surface text-ink'
                }`}
              >
                <span className="text-[12px] font-semibold leading-tight">
                  {option.label}
                </span>
                <span
                  className={`timer-digits text-[12px] leading-tight ${
                    active ? 'opacity-90' : 'text-muted'
                  }`}
                >
                  {option.minutes}m
                </span>
              </button>
            );
          })}
        </div>

        {/* Main tactile setup card: radial dial + presets + one step + toggle */}
        <div className="glass-surface flex flex-col gap-2 rounded-card p-3">
          {/* Tactile circular radial dial */}
          <div className="flex flex-col items-center">
            <div
              role="status"
              aria-live="polite"
              aria-label={dialLabel}
              className="relative flex h-[116px] w-[116px] items-center justify-center rounded-pill border border-border-soft shadow-soft"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <svg
                viewBox="0 0 136 136"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id={`dial-${dialGradientId}`}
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
                  cx="68"
                  cy="68"
                  r={DIAL_RADIUS}
                  fill="none"
                  stroke="var(--border-soft)"
                  strokeWidth="8"
                />
                <circle
                  cx="68"
                  cy="68"
                  r={DIAL_RADIUS}
                  fill="none"
                  stroke={`url(#dial-${dialGradientId})`}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={DIAL_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  className={
                    reducedMotion
                      ? undefined
                      : 'transition-[stroke-dashoffset] duration-300 ease-out'
                  }
                />
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                {isStopwatch ? (
                  <>
                    <span
                      className="timer-digits text-[46px] font-semibold leading-none text-ink"
                      aria-hidden="true"
                    >
                      ∞
                    </span>
                    <span className="mt-1 text-[12px] font-medium text-muted">
                      stopwatch
                    </span>
                  </>
                ) : (
                  <>
                    <span className="timer-digits text-[28px] font-semibold leading-none tracking-tight text-ink">
                      {formatDialClock(selectedMinutes)}
                    </span>
                    <span className="mt-0.5 text-[12px] font-medium text-muted">
                      {energy === 'heavy'
                        ? 'soft start'
                        : energy === 'cloudy'
                          ? 'gentle pace'
                          : 'minutes'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Preset duration chips */}
          <div
            role="group"
            aria-label="Timer duration presets"
            className="grid grid-cols-6 gap-1.5"
          >
            {SETUP_PRESETS.map((minutes) => {
              const active = isPresetActive(minutes);
              return (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => handleSelectPreset(minutes)}
                  aria-pressed={active}
                  aria-label={`${minutes} minutes`}
                  className={`timer-digits flex min-h-touch items-center justify-center rounded-pill border text-[13px] font-semibold transition-[transform,background-color,border-color,color,box-shadow] active:scale-95 ${
                    active
                      ? 'border-transparent bg-sky-fill text-on-sky shadow-pill dark:bg-sage dark:text-on-sage'
                      : 'border-border-soft bg-surface text-ink'
                  }`}
                >
                  {minutes}
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleToggleCustom}
              aria-pressed={isCustomActive}
              aria-expanded={customOpen}
              aria-label="Custom duration"
              className={`flex min-h-touch items-center justify-center rounded-pill border px-1 text-[12px] font-medium transition-[transform,background-color,border-color,color,box-shadow] active:scale-95 ${
                isCustomActive
                  ? 'border-transparent bg-sky-fill text-on-sky shadow-pill dark:bg-sage dark:text-on-sage'
                  : 'border-border-soft bg-surface text-ink'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
              <span className="hidden sm:inline">Custom</span>
              <span className="sr-only sm:hidden">Custom</span>
            </button>

            <button
              type="button"
              onClick={handleSelectStopwatch}
              aria-pressed={isStopwatch}
              aria-label="Stopwatch mode"
              className={`flex min-h-touch items-center justify-center rounded-pill border text-[16px] font-semibold transition-[transform,background-color,border-color,color,box-shadow] active:scale-95 ${
                isStopwatch
                  ? 'border-transparent bg-sky-fill text-on-sky shadow-pill dark:bg-sage dark:text-on-sage'
                  : 'border-border-soft bg-surface text-ink'
              }`}
            >
              <InfinityIcon className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">∞</span>
            </button>
          </div>

          {/* Inline Custom minutes stepper (1–180) */}
          {customOpen && (
            <div
              role="group"
              aria-label="Custom minutes"
              className="flex items-center justify-between gap-2 rounded-inner border border-border-soft px-2.5 py-2"
              style={{ backgroundColor: 'var(--bg-surface-soft)' }}
            >
              <label
                htmlFor={customInputId}
                className="flex items-center gap-1.5 pl-1 text-[13px] font-medium text-muted"
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Custom (1–180m)</span>
              </label>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepCustom(-1)}
                  disabled={selectedMinutes <= MIN_CUSTOM_MINUTES}
                  aria-label="Decrease minutes"
                  className="flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill border border-border-soft bg-surface text-ink transition-transform active:scale-95 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <input
                  id={customInputId}
                  type="number"
                  inputMode="numeric"
                  min={MIN_CUSTOM_MINUTES}
                  max={MAX_CUSTOM_MINUTES}
                  value={customText}
                  onChange={handleCustomInputChange}
                  onBlur={handleCustomInputBlur}
                  aria-label="Custom minutes value"
                  className="timer-digits h-11 w-14 rounded-inner border border-border-soft bg-surface text-center text-[15px] font-semibold text-ink focus:border-border-strong"
                />
                <button
                  type="button"
                  onClick={() => handleStepCustom(1)}
                  disabled={selectedMinutes >= MAX_CUSTOM_MINUTES}
                  aria-label="Increase minutes"
                  className="flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill border border-border-soft bg-surface text-ink transition-transform active:scale-95 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* One Thing Only input */}
          <div className="relative flex items-center">
            <label htmlFor={inputId} className="sr-only">
              One small step
            </label>
            <input
              id={inputId}
              type="text"
              value={intention}
              onChange={(event) => setIntention(event.target.value)}
              placeholder={COPY.oneStepPlaceholder}
              maxLength={120}
              autoComplete="off"
              className="min-h-[44px] w-full rounded-inner border border-border-soft bg-surface py-2 pl-4 pr-12 text-[14px] text-ink placeholder:text-muted focus:border-border-strong"
            />
            {intention.length > 0 && (
              <button
                type="button"
                onClick={() => setIntention('')}
                aria-label="Clear step"
                className="absolute right-0.5 flex h-11 w-11 min-h-touch min-w-touch items-center justify-center rounded-pill text-muted transition-colors hover:text-ink active:scale-95"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Calm hard-start toggle switch */}
          <button
            type="button"
            role="switch"
            aria-checked={feltHardToStart}
            onClick={() => setFeltHardToStart((prev) => !prev)}
            className="flex min-h-touch w-full items-center justify-between gap-3 rounded-inner border border-border-soft px-3.5 py-2 text-left transition-colors"
            style={{ backgroundColor: 'var(--bg-surface-soft)' }}
          >
            <span className="text-[13px] font-medium text-ink">
              {COPY.hardStartLabel}
            </span>
            <span
              aria-hidden="true"
              className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-pill border border-border-soft transition-colors duration-200"
              style={{
                backgroundColor: feltHardToStart
                  ? 'var(--accent-sage)'
                  : 'var(--border-strong)',
              }}
            >
              <span
                className={`inline-block h-5 w-5 rounded-pill shadow-pill ${
                  reducedMotion
                    ? ''
                    : 'transition-transform duration-200 ease-out'
                }`}
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  transform: feltHardToStart
                    ? 'translateX(24px)'
                    : 'translateX(4px)',
                }}
              />
            </span>
          </button>
        </div>

        {/* Full-width primary sage Start Focus button */}
        <button
          type="submit"
          className="flex min-h-[48px] w-full items-center justify-center rounded-pill bg-sage px-6 font-display text-[16px] font-semibold tracking-tight text-on-sage shadow-pill transition-transform active:scale-[0.98]"
        >
          Start Focus
        </button>

        {/* Quiet secondary action links */}
        <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0 text-[12px] text-muted">
          <button
            type="button"
            onClick={handleQuickStart}
            className="inline-flex min-h-touch items-center gap-1 rounded-pill px-2 font-medium text-muted transition-colors hover:text-ink active:scale-95"
          >
            <Zap className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
            <span>2m quick start</span>
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onArriveBreath}
            className="inline-flex min-h-touch items-center gap-1 rounded-pill px-2 font-medium text-muted transition-colors hover:text-ink active:scale-95"
          >
            <Wind className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
            <span>30s arrive breath</span>
          </button>
          {onBadDay && (
            <button
              type="button"
              onClick={onBadDay}
              className="inline-flex min-h-touch items-center gap-1 rounded-pill px-2 text-[12px] font-medium text-muted transition-colors hover:text-ink active:scale-95"
            >
              <span>Bad day? Just 3 min</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
