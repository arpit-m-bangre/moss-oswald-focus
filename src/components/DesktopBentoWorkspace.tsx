import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import {
  ArrowRight,
  Check,
  CloudRain,
  Pause,
  Play,
  Plus,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import type { SoundChannel } from '../audio/soundEngine';
import {
  CHARMS,
  COPY,
  DEFAULT_DAILY_GOAL_MINUTES,
  STARTER_MINUTES,
} from '../constants';
import {
  computeMossWeek,
  getTodayMinutes,
  localDateKey,
} from '../storage/store';
import type {
  AppStateData,
  CharmId,
  SessionMode,
  SoundLevels,
  ThemeMode,
} from '../types';
import { formatClock } from '../utils/timerMath';
import type { StartFocusPayload } from './ArriveSetup';
import { CharmIcon } from './CharmIcon';
import { SceneCanvas } from './SceneCanvas';

const BENTO_PRESETS = [15, 25, 45, 60] as const;

const SOUND_CHANNELS: readonly {
  id: SoundChannel;
  label: string;
  Icon: typeof CloudRain;
  fillVar: string;
}[] = [
  {
    id: 'rain',
    label: 'Soft rain',
    Icon: CloudRain,
    fillVar: 'var(--accent-sky-fill)',
  },
  {
    id: 'brown',
    label: 'Brown noise',
    Icon: Waves,
    fillVar: 'var(--accent-sage)',
  },
  {
    id: 'wind',
    label: 'Forest wind',
    Icon: Wind,
    fillVar: 'var(--accent-sage)',
  },
];

export interface DesktopBentoWorkspaceProps {
  phase: 'setup' | 'focus';
  theme: ThemeMode;
  data: AppStateData;
  dailyGoalMinutes?: number;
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
  onMinutesChange?: (minutes: number) => void;
  onTogglePause: () => void;
  onFinishEarly: () => void;
  onChangeSoundChannel: (channel: SoundChannel, value: number) => void;
  onToggleSoundMute: () => void;
  onOpenThought: () => void;
  onSelectMoments: () => void;
}

function toPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.min(1, Math.max(0, value)) * 100);
}

function formatMinutes(minutes: number): string {
  const safe = Number.isFinite(minutes) ? Math.max(0, minutes) : 0;
  const rounded = Math.round(safe * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}m` : `${rounded.toFixed(1)}m`;
}

function clampMinutes(value: number): number {
  if (!Number.isFinite(value)) return 25;
  return Math.min(180, Math.max(1, Math.round(value)));
}

function formatSetupClock(minutes: number): string {
  const safe = clampMinutes(minutes);
  const mm = safe < 10 ? `0${safe}` : String(safe);
  return `${mm}:00`;
}

/**
 * Desktop 03 (Bright) & Desktop 04 (Dark) — Calm Bento Workspace.
 * Two-column rounded bento grid (`max-w-[1240px]`):
 * - Left (60%): Hero Oswald diorama with soft floating timer card at bottom-center.
 * - Right (40%): Stacked calm cards (`Ambient Soundscape`, `Today's Clarity`, `Collected Moments & Latest Note`).
 */
export function DesktopBentoWorkspace({
  phase,
  theme,
  data,
  dailyGoalMinutes = DEFAULT_DAILY_GOAL_MINUTES,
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
  onMinutesChange,
  onTogglePause,
  onFinishEarly,
  onChangeSoundChannel,
  onToggleSoundMute,
  onOpenThought,
  onSelectMoments,
}: DesktopBentoWorkspaceProps) {
  const headingId = useId();
  const sliderBaseId = useId();

  const [selectedMinutes, setSelectedMinutes] = useState<number>(() =>
    clampMinutes(defaultMinutes),
  );

  const prevDefaultRef = useRef(defaultMinutes);
  useEffect(() => {
    if (prevDefaultRef.current !== defaultMinutes) {
      prevDefaultRef.current = defaultMinutes;
      setSelectedMinutes(clampMinutes(defaultMinutes));
    }
  }, [defaultMinutes]);

  const isFocus = phase === 'focus';
  const safeProgress = Number.isFinite(progress)
    ? Math.min(1, Math.max(0, progress))
    : 0;
  const clarityPercent = Math.round(safeProgress * 100);

  const todayKey = localDateKey();
  const safeGoal =
    Number.isFinite(dailyGoalMinutes) && dailyGoalMinutes > 0
      ? dailyGoalMinutes
      : DEFAULT_DAILY_GOAL_MINUTES;

  const todayMinutes = useMemo(
    () => getTodayMinutes(data, todayKey),
    [data, todayKey],
  );
  const mossWeek = useMemo(() => computeMossWeek(data), [data]);
  const goalPercent = Math.min(100, Math.round((todayMinutes / safeGoal) * 100));

  const unlockedCharmSet = useMemo(
    () => new Set<CharmId>(data.charms.map((c) => c.id)),
    [data.charms],
  );

  const latestNote = useMemo(() => {
    const withNote = [...data.sessions]
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt))
      .find((s) => s.note.trim().length > 0);
    return withNote?.note.trim() ?? '';
  }, [data.sessions]);

  const handleSelectPreset = (minutes: number) => {
    const safe = clampMinutes(minutes);
    setSelectedMinutes(safe);
    onMinutesChange?.(safe);
  };

  const handleStartSubmit = (event?: FormEvent) => {
    if (event) event.preventDefault();
    onStart({
      mode: 'timer',
      minutes: selectedMinutes,
      intention: lastNextStep.trim(),
      energy: null,
      feltHardToStart: false,
    });
  };

  const displayClock = isFocus
    ? formatClock(mode === 'stopwatch' ? elapsedSeconds : remainingSeconds)
    : formatSetupClock(selectedMinutes);

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1240px] flex-col justify-center px-6 pb-8 pt-24"
    >
      <h1 id={headingId} className="sr-only">
        Oswald Focus Bento Workspace
      </h1>

      <div className="grid grid-cols-[minmax(0,3fr)_minmax(320px,2fr)] items-stretch gap-4">
        {/* Left column (60%): Hero Oswald diorama + floating timer card */}
        <div className="relative min-h-[540px] overflow-hidden rounded-card border border-border-soft bg-surface shadow-soft">
          <SceneCanvas
            variant={isFocus ? 'focus' : 'setup'}
            theme={theme}
            progress={isFocus ? safeProgress : 0.45}
            reducedMotion={reducedMotion}
            rounded={false}
            aspectClassName="h-full w-full"
            className="h-full w-full border-0 shadow-none"
            alt="Oswald and his pup resting softly on a moss hill as fog clears"
          />

          {/* Subtle top-left status whisper during focus */}
          {isFocus && (
            <div className="pointer-events-none absolute left-5 top-5 z-10">
              <span className="glass-pill timer-digits inline-flex items-center gap-2 rounded-pill px-3.5 py-1.5 text-[12px] font-medium text-ink">
                {mode === 'stopwatch'
                  ? 'counting up calmly'
                  : `fog clearing · ${clarityPercent}%`}
              </span>
            </div>
          )}

          {/* Soft frosted timer card anchored bottom-center */}
          <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center px-5">
            <div className="glass-surface w-full max-w-[400px] rounded-card p-5">
              {isFocus ? (
                <div className="flex flex-col items-center gap-3 text-center">
                  <div
                    role="timer"
                    aria-live="off"
                    aria-label={
                      mode === 'stopwatch'
                        ? `Elapsed time ${displayClock}`
                        : `Time remaining ${displayClock}`
                    }
                    className="timer-digits text-[52px] font-semibold leading-none tracking-tight text-ink"
                  >
                    {displayClock}
                  </div>

                  {intention.trim().length > 0 && (
                    <p className="max-w-full truncate text-[13px] font-medium text-muted">
                      Right now: <span className="text-ink">{intention.trim()}</span>
                    </p>
                  )}

                  <div className="flex w-full items-center gap-2">
                    <button
                      type="button"
                      onClick={onTogglePause}
                      aria-pressed={isPaused}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-pill bg-sage px-4 font-display text-[14px] font-semibold text-on-sage shadow-pill transition-transform active:scale-[0.98]"
                    >
                      {isPaused ? (
                        <>
                          <Play className="h-4 w-4" aria-hidden="true" />
                          <span>Resume</span>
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
                      onClick={onOpenThought}
                      aria-label="Park a thought (shortcut C)"
                      className="inline-flex min-h-[46px] shrink-0 items-center gap-1 rounded-pill border border-border-soft bg-surface px-3.5 font-display text-[13px] font-semibold text-ink active:scale-95"
                    >
                      <Plus className="h-4 w-4 text-sage-text" aria-hidden="true" />
                      <span>Thought</span>
                    </button>

                    <button
                      type="button"
                      onClick={onFinishEarly}
                      className="inline-flex min-h-[46px] shrink-0 items-center rounded-pill border border-border-soft bg-surface px-3.5 text-[13px] font-medium text-muted hover:text-ink active:scale-95"
                    >
                      Finish
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleStartSubmit}
                  className="flex flex-col items-center gap-3"
                >
                  <div className="timer-digits text-[52px] font-semibold leading-none tracking-tight text-ink">
                    {displayClock}
                  </div>

                  <div
                    role="group"
                    aria-label="Bento timer presets"
                    className="grid w-full grid-cols-4 gap-1.5"
                  >
                    {BENTO_PRESETS.map((minutes) => {
                      const active = selectedMinutes === minutes;
                      return (
                        <button
                          key={minutes}
                          type="button"
                          onClick={() => handleSelectPreset(minutes)}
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
                  </div>

                  <button
                    type="submit"
                    className="flex min-h-[46px] w-full items-center justify-center rounded-pill bg-sage px-6 font-display text-[15px] font-semibold text-on-sage shadow-pill transition-transform active:scale-[0.98]"
                  >
                    Start Focus
                  </button>

                  <div className="flex items-center justify-center gap-2 text-[12px] text-muted">
                    <button
                      type="button"
                      onClick={onArriveBreath}
                      className="inline-flex min-h-touch items-center gap-1 rounded-pill px-2 font-medium hover:text-ink"
                    >
                      <Wind className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                      <span>30s arrive</span>
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        onQuickStart({
                          mode: 'starter',
                          minutes: STARTER_MINUTES,
                          intention: lastNextStep.trim(),
                          energy: null,
                          feltHardToStart: false,
                        })
                      }
                      className="inline-flex min-h-touch items-center gap-1 rounded-pill px-2 font-medium hover:text-ink"
                    >
                      <Zap className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                      <span>2m quick start</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Right column (40%): 3 stacked calm bento cards */}
        <div className="flex flex-col gap-4">
          {/* Card 1: Ambient Soundscape */}
          <section
            aria-label="Ambient Soundscape"
            className="glass-surface flex flex-col gap-2.5 rounded-card p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[15px] font-semibold text-ink">
                Ambient Soundscape
              </h2>
              <button
                type="button"
                onClick={onToggleSoundMute}
                aria-pressed={soundLevels.muted}
                aria-label={soundLevels.muted ? 'Unmute sounds' : 'Mute sounds'}
                className={`inline-flex min-h-touch items-center gap-1.5 rounded-pill border px-3 text-[12px] font-semibold transition-colors active:scale-95 ${
                  soundLevels.muted
                    ? 'border-transparent bg-gold text-on-gold'
                    : 'border-border-soft bg-surface text-ink hover:border-border-strong'
                }`}
              >
                {soundLevels.muted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-sage-text" aria-hidden="true" />
                    <span>On</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col gap-1">
              {SOUND_CHANNELS.map(({ id, label, Icon, fillVar }) => {
                const inputId = `${sliderBaseId}-${id}`;
                const percent = toPercent(soundLevels[id]);
                const sliderStyle = {
                  '--slider-percent': `${percent}%`,
                  '--slider-fill': fillVar,
                } as CSSProperties;

                return (
                  <div key={id} className="grid grid-cols-[120px_1fr_36px] items-center gap-2">
                    <label
                      htmlFor={inputId}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink"
                    >
                      <Icon
                        className="h-3.5 w-3.5 shrink-0 text-sage-text"
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                    </label>
                    <input
                      id={inputId}
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={percent}
                      aria-label={label}
                      onChange={(event) =>
                        onChangeSoundChannel(id, Number(event.target.value) / 100)
                      }
                      style={sliderStyle}
                      className={`moss-slider ${soundLevels.muted ? 'moss-slider-muted' : ''}`}
                    />
                    <span className="timer-digits text-right text-[12px] font-medium text-muted">
                      {percent}%
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Card 2: Today's Clarity */}
          <section
            aria-label="Today's Clarity"
            className="glass-surface flex flex-col gap-3 rounded-card p-5"
          >
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-[15px] font-semibold text-ink">
                  Today's Clarity
                </h2>
                <p className="timer-digits mt-1 text-[28px] font-semibold leading-none text-ink">
                  {formatMinutes(todayMinutes)}
                </p>
              </div>
              <p className="timer-digits text-[13px] font-semibold text-sage-text">
                {mossWeek.activeDays}/{mossWeek.totalDays} days
              </p>
            </div>

            <div
              role="progressbar"
              aria-label="Daily calm goal progress"
              aria-valuemin={0}
              aria-valuemax={safeGoal}
              aria-valuenow={Math.min(todayMinutes, safeGoal)}
              className="h-2.5 w-full overflow-hidden rounded-pill border border-border-soft"
              style={{ backgroundColor: 'var(--bg-canvas)' }}
            >
              <div
                className={`h-full rounded-pill bg-sage ${
                  reducedMotion
                    ? ''
                    : 'transition-[width] duration-300 ease-out'
                }`}
                style={{ width: `${goalPercent}%` }}
              />
            </div>

            <div
              aria-label="Moss week dots"
              className="grid grid-cols-7 gap-1 pt-0.5"
            >
              {mossWeek.days.map((day) => (
                <div
                  key={day.dateKey}
                  className="flex flex-col items-center gap-1"
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-pill border ${
                      day.showedUp
                        ? 'border-transparent bg-sage text-on-sage shadow-pill'
                        : day.isToday
                          ? 'border-border-strong bg-surface text-muted'
                          : 'border-border-soft bg-canvas text-muted'
                    }`}
                  >
                    {day.showedUp ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-pill"
                        style={{ backgroundColor: 'var(--border-strong)' }}
                      />
                    )}
                  </div>
                  <span className="text-[11px] text-muted">{day.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Card 3: Collected Moments & Latest Note */}
          <section
            aria-label="Collected Moments and Latest Note"
            className="glass-surface flex flex-1 flex-col justify-between gap-3 rounded-card p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[15px] font-semibold text-ink">
                Moments & Latest Note
              </h2>
              <button
                type="button"
                onClick={onSelectMoments}
                className="inline-flex min-h-touch items-center gap-1 rounded-pill px-2 text-[12px] font-semibold text-sage-text hover:text-ink"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <p
              className="line-clamp-2 rounded-inner border border-border-soft px-3.5 py-2.5 text-[13px] leading-snug text-ink"
              style={{ backgroundColor: 'var(--bg-surface-soft)' }}
            >
              {latestNote.length > 0 ? `"${latestNote}"` : COPY.emptyNotes}
            </p>

            <div className="grid grid-cols-4 gap-2">
              {CHARMS.slice(0, 8).map((charm) => (
                <button
                  key={charm.id}
                  type="button"
                  onClick={onSelectMoments}
                  aria-label={`${charm.name}${unlockedCharmSet.has(charm.id) ? '' : ' (locked)'}`}
                  className="flex min-h-[48px] items-center justify-center rounded-charm border border-border-soft bg-surface p-1.5 transition-transform hover:border-border-strong active:scale-95"
                >
                  <CharmIcon
                    id={charm.id}
                    unlocked={unlockedCharmSet.has(charm.id)}
                    size={30}
                  />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
