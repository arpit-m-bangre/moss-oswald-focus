import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from 'react';
import {
  Check,
  Download,
  Moon,
  Pause,
  Play,
  Sparkles,
  Square,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { BowlerLogo } from '../../src/components/BowlerLogo';
import { COPY, createInitialState } from '../../src/constants';
import { useSoundMixer, type SoundChannel } from '../../src/hooks/useSoundMixer';
import { useTimer } from '../../src/hooks/useTimer';
import {
  exportBackupJson,
  parseAndValidateBackup,
} from '../../src/storage/backup';
import {
  addParkedThought,
  getTodayMinutes,
  loadAppData,
  localDateKey,
  persistAppData,
  saveSession,
  updateSettings,
} from '../../src/storage/store';
import type { AppStateData, SessionMode, SoundLevels } from '../../src/types';
import { formatClock } from '../../src/utils/timerMath';
import {
  clearFocusAlarm,
  FINISH_NOTIFICATION_MESSAGE,
  readActiveTimer,
  scheduleFocusAlarm,
  setBadgeText,
  writeActiveTimer,
  type ActiveTimerState,
} from './shared';

const EXTENSION_PRESETS = [2, 5, 15, 25, 45] as const;

const SOUND_CHANNELS: readonly { id: SoundChannel; label: string }[] = [
  { id: 'rain', label: 'Soft rain' },
  { id: 'brown', label: 'Brown noise' },
  { id: 'wind', label: 'Forest wind' },
];

export function ExtensionApp() {
  const [appData, setAppData] = useState<AppStateData>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);

  const [selectedMinutes, setSelectedMinutes] = useState<number>(25);
  const [intention, setIntention] = useState('');
  const [thoughtText, setThoughtText] = useState('');
  const [thoughtFeedback, setThoughtFeedback] = useState<string | null>(null);
  const [thoughtChecks, setThoughtChecks] = useState(0);

  const [showSounds, setShowSounds] = useState(false);
  const [pendingCompletion, setPendingCompletion] =
    useState<ActiveTimerState | null>(null);
  const [noteText, setNoteText] = useState('');
  const [backupNotice, setBackupNotice] = useState<{
    kind: 'ok' | 'warn';
    text: string;
  } | null>(null);

  const activeMetaRef = useRef<ActiveTimerState | null>(null);
  const thoughtInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const appDataRef = useRef<AppStateData>(appData);
  appDataRef.current = appData;

  const commitData = useCallback((next: AppStateData) => {
    appDataRef.current = next;
    setAppData(next);
    void persistAppData(next);
  }, []);

  const handleTimerComplete = useCallback(() => {
    const meta = activeMetaRef.current;
    const completedState: ActiveTimerState = meta
      ? {
          ...meta,
          status: 'completed',
          targetEndMs: null,
          pausedRemainingMs: 0,
          completedAtMs: Date.now(),
        }
      : {
          status: 'completed',
          mode: 'timer',
          plannedMinutes: selectedMinutes,
          intention,
          startedAtMs: Date.now() - selectedMinutes * 60_000,
          targetEndMs: null,
          pausedRemainingMs: 0,
          completedAtMs: Date.now(),
        };

    activeMetaRef.current = completedState;
    setPendingCompletion(completedState);
    void clearFocusAlarm();
    void setBadgeText('');
    void writeActiveTimer(completedState);
  }, [intention, selectedMinutes]);

  const timer = useTimer({
    initialMode: 'timer',
    initialMinutes: 25,
    onComplete: handleTimerComplete,
  });

  const handleSoundLevelsChange = useCallback(
    (nextLevels: SoundLevels) => {
      const updated = updateSettings(appDataRef.current, {
        soundLevels: nextLevels,
      });
      commitData(updated);
    },
    [commitData],
  );

  const sound = useSoundMixer({
    levels: appData.settings.soundLevels,
    onLevelsChange: handleSoundLevelsChange,
    disposeOnUnmount: true,
  });

  const theme = appData.settings.theme;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      const [loaded, savedTimer] = await Promise.all([
        loadAppData(),
        readActiveTimer(),
      ]);
      if (cancelled) return;

      appDataRef.current = loaded;
      setAppData(loaded);

      if (loaded.lastNextStep && !savedTimer) {
        setIntention(loaded.lastNextStep);
      }

      if (savedTimer) {
        setSelectedMinutes(savedTimer.plannedMinutes || 25);
        setIntention(savedTimer.intention || '');
        activeMetaRef.current = savedTimer;

        if (savedTimer.status === 'completed') {
          setPendingCompletion(savedTimer);
        } else if (
          savedTimer.status === 'running' &&
          typeof savedTimer.targetEndMs === 'number'
        ) {
          const remainingMs = savedTimer.targetEndMs - Date.now();
          if (remainingMs <= 0) {
            const finished: ActiveTimerState = {
              ...savedTimer,
              status: 'completed',
              targetEndMs: null,
              pausedRemainingMs: 0,
              completedAtMs: Date.now(),
            };
            activeMetaRef.current = finished;
            setPendingCompletion(finished);
            void clearFocusAlarm();
            void setBadgeText('');
            void writeActiveTimer(finished);
          } else {
            timer.start({
              mode: 'timer',
              minutes: remainingMs / 60_000,
            });
            const badgeMin = Math.max(1, Math.ceil(remainingMs / 60_000));
            void setBadgeText(`${badgeMin}m`);
          }
        } else if (
          savedTimer.status === 'paused' &&
          savedTimer.pausedRemainingMs > 0
        ) {
          timer.start({
            mode: 'timer',
            minutes: savedTimer.pausedRemainingMs / 60_000,
          });
          timer.pause();
        }
      }

      setHydrated(true);
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
    // Run once on popup mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update extension badge once per minute while running.
  useEffect(() => {
    if (!hydrated) return;
    if (timer.isRunning && timer.remainingSeconds > 0) {
      const mins = Math.max(1, Math.ceil(timer.remainingSeconds / 60));
      void setBadgeText(`${mins}m`);
    } else if (!timer.isRunning && !pendingCompletion) {
      void setBadgeText('');
    }
  }, [hydrated, timer.isRunning, Math.ceil(timer.remainingSeconds / 60), pendingCompletion]);

  // Shortcut `C` focuses Thought Box when not typing in an input.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (event.key.toLowerCase() === 'c' && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        thoughtInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const todayKey = localDateKey();
  const todayMinutes = useMemo(
    () => getTodayMinutes(appData, todayKey),
    [appData, todayKey],
  );
  const parkedCount = useMemo(
    () => appData.thoughts.filter((t) => t.status === 'parked').length,
    [appData.thoughts],
  );

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    commitData(updateSettings(appDataRef.current, { theme: nextTheme }));
  }, [theme, commitData]);

  const handleSelectPreset = (minutes: number) => {
    if (timer.isRunning || timer.isPaused) return;
    setSelectedMinutes(minutes);
    timer.reset({ mode: 'timer', minutes });
  };

  const handleStart = () => {
    const nowMs = Date.now();
    const targetEndMs = nowMs + selectedMinutes * 60_000;
    const mode: SessionMode = selectedMinutes === 2 ? 'starter' : 'timer';

    const state: ActiveTimerState = {
      status: 'running',
      mode,
      plannedMinutes: selectedMinutes,
      intention: intention.trim(),
      startedAtMs: nowMs,
      targetEndMs,
      pausedRemainingMs: selectedMinutes * 60_000,
    };

    activeMetaRef.current = state;
    setPendingCompletion(null);
    setNoteText('');

    timer.start({ mode: 'timer', minutes: selectedMinutes });
    scheduleFocusAlarm(targetEndMs);
    void setBadgeText(`${selectedMinutes}m`);
    void writeActiveTimer(state);
  };

  const handlePause = () => {
    timer.pause();
    const remainingMs = Math.max(0, timer.remainingSeconds * 1000);
    const meta = activeMetaRef.current;
    if (meta) {
      const updated: ActiveTimerState = {
        ...meta,
        status: 'paused',
        targetEndMs: null,
        pausedRemainingMs: remainingMs,
      };
      activeMetaRef.current = updated;
      void writeActiveTimer(updated);
    }
    void clearFocusAlarm();
    void setBadgeText('');
  };

  const handleResume = () => {
    const remainingMs = Math.max(1000, timer.remainingSeconds * 1000);
    const targetEndMs = Date.now() + remainingMs;
    timer.resume();
    const meta = activeMetaRef.current;
    if (meta) {
      const updated: ActiveTimerState = {
        ...meta,
        status: 'running',
        targetEndMs,
        pausedRemainingMs: remainingMs,
      };
      activeMetaRef.current = updated;
      void writeActiveTimer(updated);
    }
    scheduleFocusAlarm(targetEndMs);
    void setBadgeText(`${Math.max(1, Math.ceil(remainingMs / 60_000))}m`);
  };

  const handleStopAndSave = () => {
    const result = timer.finishEarly();
    const meta = activeMetaRef.current;
    const finished: ActiveTimerState = {
      status: 'completed',
      mode: meta?.mode ?? 'timer',
      plannedMinutes: meta?.plannedMinutes ?? selectedMinutes,
      intention: meta?.intention ?? intention.trim(),
      startedAtMs: meta?.startedAtMs ?? Date.now() - result.elapsedMinutes * 60_000,
      targetEndMs: null,
      pausedRemainingMs: 0,
      completedAtMs: Date.now(),
    };
    activeMetaRef.current = finished;
    setPendingCompletion(finished);
    void clearFocusAlarm();
    void setBadgeText('');
    void writeActiveTimer(finished);
  };

  const handleSaveNote = (event: FormEvent) => {
    event.preventDefault();
    const meta = pendingCompletion;
    if (!meta) return;

    const endedMs = meta.completedAtMs ?? Date.now();
    const rawElapsedMin = Math.max(
      0.1,
      Math.round(((endedMs - meta.startedAtMs) / 60_000) * 10) / 10,
    );
    const elapsedMinutes = Math.min(meta.plannedMinutes, rawElapsedMin);

    const saved = saveSession(appDataRef.current, {
      startedAt: new Date(meta.startedAtMs).toISOString(),
      endedAt: new Date(endedMs).toISOString(),
      mode: meta.mode,
      targetMinutes: meta.plannedMinutes,
      elapsedMinutes,
      completed: elapsedMinutes >= meta.plannedMinutes - 0.1,
      intention: meta.intention,
      note: noteText,
      theme,
    });

    commitData(saved.data);
    activeMetaRef.current = null;
    setPendingCompletion(null);
    setNoteText('');
    timer.reset({ mode: 'timer', minutes: selectedMinutes });
    void writeActiveTimer(null);
    void clearFocusAlarm();
    void setBadgeText('');
  };

  const handleSaveThought = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = thoughtText.trim();
    if (!trimmed) {
      setThoughtChecks((c) => c + 1);
      if (parkedCount > 0 && thoughtChecks >= 1) {
        setThoughtFeedback(COPY.alreadySaved);
      }
      return;
    }

    const updated = addParkedThought(appDataRef.current, trimmed);
    commitData(updated);
    setThoughtText('');
    setThoughtFeedback('Hidden safely till the end.');
    window.setTimeout(() => {
      setThoughtFeedback((cur) =>
        cur === 'Hidden safely till the end.' ? null : cur,
      );
    }, 2200);
  };

  const handleExportBackup = () => {
    const json = exportBackupJson(appDataRef.current);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oswald-focus-backup-${localDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupNotice({ kind: 'ok', text: COPY.backupSaved });
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseAndValidateBackup(text);
      if (!parsed.ok) {
        setBackupNotice({ kind: 'warn', text: parsed.error });
        return;
      }
      commitData(parsed.data);
      setBackupNotice({ kind: 'ok', text: COPY.backupRestored });
    } catch {
      setBackupNotice({ kind: 'warn', text: COPY.backupInvalidJson });
    }
  };

  const displaySeconds =
    timer.isRunning || timer.isPaused
      ? timer.remainingSeconds
      : pendingCompletion
        ? 0
        : selectedMinutes * 60;

  const progressPct = pendingCompletion
    ? 100
    : timer.isRunning || timer.isPaused
      ? Math.round(timer.progress * 100)
      : 0;

  const fogGlowOpacity = Math.min(1, 0.28 + (progressPct / 100) * 0.72);
  const statusLabel = pendingCompletion
    ? 'fog cleared'
    : timer.isRunning
      ? `fog clearing · ${progressPct}%`
      : timer.isPaused
        ? 'paused softly'
        : 'ready when you are';

  return (
    <main className="ext-shell">
      <header className="ext-header">
        <div className="ext-brand">
          <BowlerLogo size={28} theme={theme} />
          <div className="ext-brand-text">
            <span className="ext-title">oswald · focus</span>
            <span className="ext-subtitle">quiet tab companion</span>
          </div>
        </div>
        <div className="ext-header-actions">
          <span className="ext-pill-badge" title="Calm minutes today">
            {todayMinutes}m
          </span>
          <button
            type="button"
            className="ext-icon-btn"
            onClick={toggleTheme}
            aria-label={
              theme === 'light'
                ? 'Switch to Midnight Park dark mode'
                : 'Switch to Morning Meadow bright mode'
            }
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>
      </header>

      <section className="ext-card" aria-label="Focus timer">
        <div
          className="ext-fog-glow"
          style={{ opacity: fogGlowOpacity }}
          aria-hidden="true"
        />

        <div className="ext-timer-top">
          <span>{statusLabel}</span>
          <span>{selectedMinutes}m</span>
        </div>

        <div className="ext-timer-digits" role="timer" aria-live="off">
          {formatClock(displaySeconds)}
        </div>

        <div className="ext-progress-track" aria-hidden="true">
          <div
            className="ext-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="ext-presets" role="group" aria-label="Timer presets">
          {EXTENSION_PRESETS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              className="ext-preset-btn"
              data-active={selectedMinutes === minutes}
              disabled={timer.isRunning || timer.isPaused || Boolean(pendingCompletion)}
              onClick={() => handleSelectPreset(minutes)}
            >
              {minutes}m
            </button>
          ))}
        </div>

        <input
          type="text"
          className="ext-input"
          placeholder={COPY.oneStepPlaceholder}
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          disabled={Boolean(pendingCompletion)}
          aria-label="One small step"
        />

        {pendingCompletion ? (
          <form className="ext-complete-banner" onSubmit={handleSaveNote}>
            <p className="ext-complete-title">{FINISH_NOTIFICATION_MESSAGE}</p>
            <input
              type="text"
              className="ext-input"
              placeholder={COPY.notePrompt}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              aria-label="One-line memory note"
              autoFocus
            />
            <button type="submit" className="ext-btn-primary">
              <Check size={15} />
              Save calm line
            </button>
          </form>
        ) : (
          <div className="ext-row">
            {!timer.isRunning && !timer.isPaused ? (
              <button
                type="button"
                className="ext-btn-primary"
                onClick={handleStart}
              >
                <Play size={15} />
                Start Focus
              </button>
            ) : timer.isRunning ? (
              <>
                <button
                  type="button"
                  className="ext-btn-primary"
                  onClick={handlePause}
                >
                  <Pause size={15} />
                  Pause
                </button>
                <button
                  type="button"
                  className="ext-btn-secondary"
                  onClick={handleStopAndSave}
                >
                  <Square size={13} />
                  Finish
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="ext-btn-primary"
                  onClick={handleResume}
                >
                  <Play size={15} />
                  Resume
                </button>
                <button
                  type="button"
                  className="ext-btn-secondary"
                  onClick={handleStopAndSave}
                >
                  <Square size={13} />
                  Finish
                </button>
              </>
            )}
          </div>
        )}
      </section>

      <section className="ext-card ext-card-compact" aria-label="Thought box">
        <div className="ext-section-head">
          <span className="ext-section-title">
            <Sparkles size={14} />
            Thought box
          </span>
          <span className="ext-muted-chip">
            {parkedCount > 0 ? `${parkedCount} hidden` : 'press C'}
          </span>
        </div>

        <form className="ext-row" onSubmit={handleSaveThought}>
          <input
            ref={thoughtInputRef}
            type="text"
            className="ext-input"
            placeholder={COPY.thoughtPlaceholder}
            value={thoughtText}
            onChange={(e) => setThoughtText(e.target.value)}
            aria-label="Park a racing thought"
          />
          <button type="submit" className="ext-btn-secondary">
            Hide
          </button>
        </form>

        {thoughtFeedback && <p className="ext-status-line">{thoughtFeedback}</p>}
      </section>

      <section className="ext-card ext-card-compact" aria-label="Ambient soundscape">
        <div className="ext-section-head">
          <button
            type="button"
            className="ext-section-title"
            onClick={() => setShowSounds((prev) => !prev)}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
            }}
            aria-expanded={showSounds}
          >
            <Wind size={14} />
            Ambient sound
          </button>
          <div className="ext-row" style={{ gap: 6 }}>
            <button
              type="button"
              className="ext-icon-btn"
              style={{ width: 28, height: 28 }}
              onClick={() => sound.toggleMute()}
              aria-label={sound.levels.muted ? 'Unmute sounds' : 'Mute sounds'}
            >
              {sound.levels.muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <button
              type="button"
              className="ext-btn-secondary"
              style={{ padding: '4px 10px' }}
              onClick={() => setShowSounds((prev) => !prev)}
            >
              {showSounds ? 'Hide' : 'Mix'}
            </button>
          </div>
        </div>

        {showSounds && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {SOUND_CHANNELS.map((ch) => {
              const value = sound.levels[ch.id];
              const pct = Math.round(value * 100);
              return (
                <label key={ch.id} className="ext-sound-row">
                  <span>{ch.label}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={pct}
                    disabled={sound.levels.muted}
                    className="ext-slider"
                    style={{ '--slider-pct': `${pct}%` } as CSSProperties}
                    onChange={(e) =>
                      sound.setChannel(ch.id, Number(e.target.value) / 100)
                    }
                  />
                  <span className="ext-sound-pct">{pct}%</span>
                </label>
              );
            })}
          </div>
        )}
      </section>

      <footer className="ext-footer">
        <button
          type="button"
          className="ext-footer-btn"
          onClick={handleExportBackup}
        >
          <Download size={13} />
          Export backup
        </button>
        <button
          type="button"
          className="ext-footer-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={13} />
          Import backup
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="ext-hidden-input"
          onChange={handleImportFile}
        />
      </footer>

      {backupNotice && (
        <p
          className={
            backupNotice.kind === 'ok' ? 'ext-status-line' : 'ext-status-warn'
          }
        >
          {backupNotice.text}
        </p>
      )}
    </main>
  );
}
