import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArriveSetup,
  type StartFocusPayload,
} from './components/ArriveSetup';
import { BottomPillNav, type NavTab } from './components/BottomPillNav';
import { ClarityDashboard } from './components/ClarityDashboard';
import { DesktopBentoWorkspace } from './components/DesktopBentoWorkspace';
import { DesktopFocusSanctuary } from './components/DesktopFocusSanctuary';
import { DesktopTopBar } from './components/DesktopTopBar';
import {
  MemoryCompleteModal,
  type MemoryCompleteSavePayload,
} from './components/MemoryCompleteModal';
import {
  MindfulBreath,
  type BreathCompleteResult,
  type BreathPurpose,
} from './components/MindfulBreath';
import { QuietFocus } from './components/QuietFocus';
import { ReturnGuardOverlay } from './components/ReturnGuardOverlay';
import { SettingsSheet } from './components/SettingsSheet';
import { SoundMixerSheet } from './components/SoundMixerSheet';
import { ThoughtBoxDrawer } from './components/ThoughtBoxDrawer';
import {
  DEFAULT_DAILY_GOAL_MINUTES,
  MVD_MINUTES,
  STARTER_MINUTES,
  URGE_WAIT_SECONDS,
  createInitialState,
} from './constants';
import { useBackButton } from './hooks/useBackButton';
import type { BreathPhase } from './hooks/useBreathCycle';
import { useHaptics } from './hooks/useHaptics';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useSoundMixer } from './hooks/useSoundMixer';
import { useTimer, type TimerFinishResult } from './hooks/useTimer';
import { useVisibilityGuard } from './hooks/useVisibilityGuard';
import { useWakeLock } from './hooks/useWakeLock';
import {
  cancelFinishNotification,
  scheduleFinishNotification,
  syncNativeStatusBar,
} from './native/capacitorBridges';
import {
  addParkedThought,
  getKeptThoughtsCount,
  loadAppData,
  persistAppData,
  saveSession,
  triageThought,
  updateSettings,
  type SettingsPatch,
} from './storage/store';
import type {
  AppStateData,
  BreathMode,
  DesktopLayoutMode,
  EnergyLevel,
  SessionMode,
  SoundLevels,
  ThemeMode,
} from './types';

type Screen = 'setup' | 'focus' | 'breath' | 'moments';

interface ActiveSessionMeta {
  id: string;
  mode: SessionMode;
  targetMinutes: number;
  startedAt: string;
  intention: string;
  energy: EnergyLevel | null;
  feltHardToStart: boolean;
  theme: ThemeMode;
}

interface PendingMemorySession extends ActiveSessionMeta {
  elapsedMinutes: number;
  completed: boolean;
  partial: boolean;
  endedAt: string;
}

const THEME_COLORS: Record<ThemeMode, string> = {
  light: '#ECEFE9',
  dark: '#0F1517',
};

let sessionSeq = 0;

function makeSessionId(prefix = 'sess'): string {
  sessionSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${sessionSeq.toString(36)}`;
}

function syncThemeColorMeta(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const color = THEME_COLORS[theme];
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  if (metas.length > 0) {
    metas.forEach((meta) => meta.setAttribute('content', color));
    return;
  }
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = color;
  document.head.appendChild(meta);
}

export default function App() {
  const [appData, setAppData] = useState<AppStateData>(createInitialState);
  const [isHydrated, setIsHydrated] = useState(false);
  const userMutatedRef = useRef(false);

  const [screen, setScreen] = useState<Screen>('setup');
  const [breathPurpose, setBreathPurpose] = useState<BreathPurpose>('arrive');
  const [breathStartedAt, setBreathStartedAt] = useState<string>(() =>
    new Date().toISOString(),
  );
  const [breathCuesEnabled, setBreathCuesEnabled] = useState(true);

  const [soundSheetOpen, setSoundSheetOpen] = useState(false);
  const [thoughtBoxOpen, setThoughtBoxOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [thoughtOpenCount, setThoughtOpenCount] = useState(0);

  const [pendingMemory, setPendingMemory] =
    useState<PendingMemorySession | null>(null);
  const [setupIntention, setSetupIntention] = useState('');

  const activeSessionRef = useRef<ActiveSessionMeta | null>(null);
  const pausedFocusBeforeUrgeRef = useRef<boolean>(false);
  const appDataRef = useRef<AppStateData>(appData);
  appDataRef.current = appData;

  const { theme, reducedMotion, soundLevels } = appData.settings;
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const desktopLayout: DesktopLayoutMode =
    appData.settings.desktopLayout ?? 'sanctuary';
  const dailyGoalMinutes =
    appData.settings.dailyGoalMinutes ?? DEFAULT_DAILY_GOAL_MINUTES;

  // Hydrate offline state once on mount without overwriting early user taps.
  useEffect(() => {
    let active = true;
    void loadAppData().then((loaded) => {
      if (!active) return;
      if (!userMutatedRef.current) {
        setAppData(loaded);
        setSetupIntention(loaded.lastNextStep);
      }
      setIsHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Auto-persist every state change once hydrated.
  useEffect(() => {
    if (!isHydrated) return;
    void persistAppData(appData);
  }, [appData, isHydrated]);

  // Sync theme attribute, dark class, reduce-motion class, and theme-color meta.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    syncThemeColorMeta(theme);
    void syncNativeStatusBar(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
  }, [reducedMotion]);

  const mutateData = useCallback(
    (updater: (prev: AppStateData) => AppStateData) => {
      userMutatedRef.current = true;
      setAppData(updater);
    },
    [],
  );

  const handleUpdateSettings = useCallback(
    (patch: SettingsPatch) => {
      mutateData((prev) => updateSettings(prev, patch));
    },
    [mutateData],
  );

  const handleRestoreData = useCallback((nextData: AppStateData) => {
    userMutatedRef.current = true;
    setAppData(nextData);
    setSetupIntention(nextData.lastNextStep);
  }, []);

  const handleSoundLevelsChange = useCallback(
    (nextLevels: SoundLevels) => {
      mutateData((prev) => updateSettings(prev, { soundLevels: nextLevels }));
    },
    [mutateData],
  );

  const sound = useSoundMixer({
    levels: soundLevels,
    onLevelsChange: handleSoundLevelsChange,
  });
  const {
    unlock: unlockSound,
    playChime,
    setChannel: setSoundChannel,
    toggleMute: toggleSoundMute,
    applyPreset: applySoundPreset,
  } = sound;

  const haptics = useHaptics({
    enabled: appData.settings.hapticsEnabled,
  });

  const openMemoryFromSession = useCallback(
    (meta: ActiveSessionMeta, elapsedMinutes: number, isPartial: boolean) => {
      setSoundSheetOpen(false);
      setThoughtBoxOpen(false);
      setPendingMemory({
        ...meta,
        elapsedMinutes,
        completed: !isPartial,
        partial: isPartial,
        endedAt: new Date().toISOString(),
      });
    },
    [],
  );

  const handleTimerCompleteRef = useRef<(result: TimerFinishResult) => void>(
    () => {},
  );

  const timer = useTimer({
    initialMode: 'timer',
    initialMinutes: appData.settings.defaultMinutes,
    onComplete: (result) => {
      handleTimerCompleteRef.current(result);
    },
  });
  const {
    start: startTimer,
    pause: pauseTimer,
    resume: resumeTimer,
    finishEarly: finishTimerEarly,
    reset: resetTimer,
  } = timer;

  handleTimerCompleteRef.current = (result: TimerFinishResult) => {
    playChime('complete');
    haptics.pulse('soft');
    const meta: ActiveSessionMeta = activeSessionRef.current ?? {
      id: makeSessionId('sess'),
      mode: result.mode,
      targetMinutes: result.plannedMinutes,
      startedAt: new Date(
        Date.now() - Math.max(0, result.elapsedMinutes * 60_000),
      ).toISOString(),
      intention: setupIntention.trim(),
      energy: null,
      feltHardToStart: false,
      theme: appDataRef.current.settings.theme,
    };
    openMemoryFromSession(meta, result.elapsedMinutes, result.isPartial);
  };

  const guard = useVisibilityGuard({
    isRunning: screen === 'focus' && timer.isRunning && !pendingMemory,
    enabled: appData.settings.returnGuardEnabled,
  });

  useWakeLock({
    active:
      ((screen === 'focus' && timer.isRunning) || screen === 'breath') &&
      !pendingMemory,
    enabled: appData.settings.keepAwakeEnabled,
  });

  // Schedule soft finish notification while a countdown focus timer runs.
  useEffect(() => {
    if (
      screen === 'focus' &&
      timer.isRunning &&
      timer.mode !== 'stopwatch' &&
      timer.targetEndMs !== null &&
      !pendingMemory
    ) {
      void scheduleFinishNotification(timer.targetEndMs);
      return;
    }
    void cancelFinishNotification();
  }, [screen, timer.isRunning, timer.mode, timer.targetEndMs, pendingMemory]);

  useEffect(() => {
    return () => {
      void cancelFinishNotification();
    };
  }, []);

  const startFocusSession = useCallback(
    (payload: StartFocusPayload) => {
      void unlockSound();
      const targetMinutes =
        payload.mode === 'stopwatch'
          ? 0
          : payload.mode === 'starter'
            ? STARTER_MINUTES
            : payload.mode === 'mvd'
              ? MVD_MINUTES
              : payload.mode === 'urge'
                ? URGE_WAIT_SECONDS / 60
                : payload.minutes;

      const meta: ActiveSessionMeta = {
        id: makeSessionId('sess'),
        mode: payload.mode,
        targetMinutes,
        startedAt: new Date().toISOString(),
        intention: payload.intention.trim(),
        energy: payload.energy,
        feltHardToStart: payload.feltHardToStart,
        theme: appDataRef.current.settings.theme,
      };
      activeSessionRef.current = meta;
      pausedFocusBeforeUrgeRef.current = false;
      setThoughtOpenCount(0);
      setSoundSheetOpen(false);
      setThoughtBoxOpen(false);
      setSettingsOpen(false);
      setPendingMemory(null);
      setScreen('focus');
      startTimer({ mode: payload.mode, minutes: payload.minutes });
    },
    [startTimer, unlockSound],
  );

  const handleArriveBreath = useCallback(() => {
    void unlockSound();
    pausedFocusBeforeUrgeRef.current = false;
    setBreathPurpose('arrive');
    setBreathStartedAt(new Date().toISOString());
    setSoundSheetOpen(false);
    setSettingsOpen(false);
    setScreen('breath');
  }, [unlockSound]);

  const handleBadDayStart = useCallback(() => {
    void unlockSound();
    pausedFocusBeforeUrgeRef.current = false;
    setBreathPurpose('mvd');
    setBreathStartedAt(new Date().toISOString());
    setSoundSheetOpen(false);
    setSettingsOpen(false);
    setScreen('breath');
  }, [unlockSound]);

  const handleOpenUrgeFromFocus = useCallback(() => {
    void unlockSound();
    if (timer.isRunning) {
      pauseTimer();
    }
    pausedFocusBeforeUrgeRef.current = true;
    setBreathPurpose('urge');
    setBreathStartedAt(new Date().toISOString());
    setSoundSheetOpen(false);
    setThoughtBoxOpen(false);
    setScreen('breath');
  }, [pauseTimer, timer.isRunning, unlockSound]);

  const handleBreathCueChange = useCallback(
    (phase: BreathPhase) => {
      haptics.pulse(phase);
      if (phase === 'inhale') {
        playChime('breath');
      }
    },
    [haptics, playChime],
  );

  const handleBreathModeChange = useCallback(
    (mode: BreathMode) => {
      handleUpdateSettings({ breathMode: mode });
    },
    [handleUpdateSettings],
  );

  const handleBreathComplete = useCallback(
    (result: BreathCompleteResult) => {
      if (result.purpose === 'arrive') {
        startFocusSession({
          mode: 'timer',
          minutes: appDataRef.current.settings.defaultMinutes,
          intention: setupIntention.trim(),
          energy: null,
          feltHardToStart: false,
        });
        return;
      }

      if (result.purpose === 'urge' || result.purpose === 'mvd') {
        playChime('complete');
        haptics.pulse('soft');
        const mode: SessionMode = result.purpose === 'urge' ? 'urge' : 'mvd';
        const targetMinutes =
          mode === 'urge' ? URGE_WAIT_SECONDS / 60 : MVD_MINUTES;
        const elapsedMinutes = Math.round((result.elapsedSeconds / 60) * 10) / 10;
        const meta: ActiveSessionMeta = {
          id: makeSessionId(mode),
          mode,
          targetMinutes,
          startedAt: breathStartedAt,
          intention:
            mode === 'urge'
              ? 'Wait out the urge'
              : 'Bad-day minimum reset',
          energy: null,
          feltHardToStart: false,
          theme: appDataRef.current.settings.theme,
        };
        activeSessionRef.current = meta;
        openMemoryFromSession(meta, elapsedMinutes, !result.completed);
        return;
      }

      setScreen('setup');
    },
    [
      breathStartedAt,
      haptics,
      openMemoryFromSession,
      playChime,
      setupIntention,
      startFocusSession,
    ],
  );

  const handleBreathSkip = useCallback(() => {
    if (breathPurpose === 'arrive') {
      startFocusSession({
        mode: 'timer',
        minutes: appDataRef.current.settings.defaultMinutes,
        intention: setupIntention.trim(),
        energy: null,
        feltHardToStart: false,
      });
      return;
    }

    if (breathPurpose === 'urge' && pausedFocusBeforeUrgeRef.current) {
      pausedFocusBeforeUrgeRef.current = false;
      setScreen('focus');
      resumeTimer();
      return;
    }

    setScreen('setup');
  }, [breathPurpose, resumeTimer, setupIntention, startFocusSession]);

  const handleTogglePause = useCallback(() => {
    if (timer.isPaused) {
      void unlockSound();
      resumeTimer();
    } else {
      pauseTimer();
    }
  }, [pauseTimer, resumeTimer, timer.isPaused, unlockSound]);

  const handleFinishEarly = useCallback(() => {
    const result = finishTimerEarly();
    if (result.elapsedMinutes > 0) {
      playChime('complete');
    }
    const meta: ActiveSessionMeta = activeSessionRef.current ?? {
      id: makeSessionId('sess'),
      mode: result.mode,
      targetMinutes: result.plannedMinutes,
      startedAt: new Date(
        Date.now() - Math.max(0, result.elapsedMinutes * 60_000),
      ).toISOString(),
      intention: setupIntention.trim(),
      energy: null,
      feltHardToStart: false,
      theme: appDataRef.current.settings.theme,
    };
    openMemoryFromSession(meta, result.elapsedMinutes, result.isPartial);
  }, [finishTimerEarly, openMemoryFromSession, playChime, setupIntention]);

  const handleOpenSound = useCallback(() => {
    void unlockSound();
    setSoundSheetOpen(true);
  }, [unlockSound]);

  const handleCloseSound = useCallback(() => {
    setSoundSheetOpen(false);
  }, []);

  const handleOpenThought = useCallback(() => {
    setThoughtOpenCount((prev) => prev + 1);
    setThoughtBoxOpen(true);
  }, []);

  const handleCloseThought = useCallback(() => {
    setThoughtBoxOpen(false);
  }, []);

  const handleOpenSettings = useCallback(() => {
    setSettingsOpen(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const handleSelectFocusNav = useCallback(() => {
    setSoundSheetOpen(false);
    setScreen('setup');
  }, []);

  const handleSelectMomentsNav = useCallback(() => {
    setSoundSheetOpen(false);
    setScreen('moments');
  }, []);

  const handleSaveThought = useCallback(
    (text: string) => {
      const sessionId = activeSessionRef.current?.id;
      mutateData((prev) => addParkedThought(prev, text, new Date(), sessionId));
    },
    [mutateData],
  );

  const handleTriageThought = useCallback(
    (thoughtId: string, action: 'keep' | 'letGo'): boolean => {
      const result = triageThought(
        appDataRef.current,
        thoughtId,
        action,
        new Date(),
      );
      if (result.applied) {
        userMutatedRef.current = true;
        appDataRef.current = result.data;
        setAppData(result.data);
      }
      return result.applied;
    },
    [],
  );

  const handleLetGoThought = useCallback(
    (thoughtId: string) => {
      mutateData((prev) => triageThought(prev, thoughtId, 'letGo').data);
    },
    [mutateData],
  );

  const finalizeMemorySession = useCallback(
    (payload: MemoryCompleteSavePayload | null, goToMoments: boolean) => {
      if (pendingMemory) {
        mutateData((prev) => {
          const result = saveSession(prev, {
            id: pendingMemory.id,
            startedAt: pendingMemory.startedAt,
            endedAt: pendingMemory.endedAt,
            mode: pendingMemory.mode,
            targetMinutes: pendingMemory.targetMinutes,
            elapsedMinutes: pendingMemory.elapsedMinutes,
            completed: pendingMemory.completed,
            partial: pendingMemory.partial,
            intention: pendingMemory.intention,
            note: payload?.note ?? '',
            nextStep: payload?.nextStep ?? '',
            tag: payload?.tag ?? null,
            energy: pendingMemory.energy,
            feltHardToStart: pendingMemory.feltHardToStart,
            theme: pendingMemory.theme,
          });
          return result.data;
        });
        if (payload?.nextStep.trim()) {
          setSetupIntention(payload.nextStep.trim());
        }
      }
      setPendingMemory(null);
      activeSessionRef.current = null;
      pausedFocusBeforeUrgeRef.current = false;
      setThoughtOpenCount(0);
      resetTimer({
        mode: 'timer',
        minutes: appDataRef.current.settings.defaultMinutes,
      });
      setScreen(goToMoments ? 'moments' : 'setup');
    },
    [mutateData, pendingMemory, resetTimer],
  );

  const handleSaveMemory = useCallback(
    (payload: MemoryCompleteSavePayload) => {
      finalizeMemorySession(payload, true);
    },
    [finalizeMemorySession],
  );

  const handleSkipMemory = useCallback(() => {
    finalizeMemorySession(null, false);
  }, [finalizeMemorySession]);

  const handleStartTwoMinFromClarity = useCallback(
    (intention?: string) => {
      const cleaned = (intention ?? '').trim();
      if (cleaned.length > 0) {
        setSetupIntention(cleaned);
      }
      startFocusSession({
        mode: 'starter',
        minutes: STARTER_MINUTES,
        intention: cleaned,
        energy: null,
        feltHardToStart: false,
      });
    },
    [startFocusSession],
  );

  const handleToggleTheme = useCallback(() => {
    handleUpdateSettings({ theme: theme === 'light' ? 'dark' : 'light' });
  }, [handleUpdateSettings, theme]);

  const handleToggleDesktopLayout = useCallback(
    (next: DesktopLayoutMode) => {
      handleUpdateSettings({ desktopLayout: next });
    },
    [handleUpdateSettings],
  );

  const handleMinutesChange = useCallback(
    (minutes: number) => {
      handleUpdateSettings({ defaultMinutes: minutes });
    },
    [handleUpdateSettings],
  );

  // App-level Android Back fallback (runs only when no sheet/modal/overlay consumes it).
  useBackButton(() => {
    if (screen === 'breath') {
      handleBreathSkip();
      return true;
    }
    if (screen === 'focus') {
      handleFinishEarly();
      return true;
    }
    if (screen === 'moments') {
      setScreen('setup');
      return true;
    }
    return false;
  }, !soundSheetOpen && !thoughtBoxOpen && !settingsOpen && !pendingMemory && !guard.showReturnNudge);

  const previewUnlockedCharmIds = useMemo(() => {
    if (!pendingMemory) return [];
    const preview = saveSession(appData, {
      id: pendingMemory.id,
      startedAt: pendingMemory.startedAt,
      endedAt: pendingMemory.endedAt,
      mode: pendingMemory.mode,
      targetMinutes: pendingMemory.targetMinutes,
      elapsedMinutes: pendingMemory.elapsedMinutes,
      completed: pendingMemory.completed,
      partial: pendingMemory.partial,
      intention: pendingMemory.intention,
      energy: pendingMemory.energy,
      feltHardToStart: pendingMemory.feltHardToStart,
      theme: pendingMemory.theme,
    });
    return preview.newCharms.map((c) => c.id);
  }, [appData, pendingMemory]);

  const parkedThoughts = useMemo(
    () => appData.thoughts.filter((t) => t.status === 'parked'),
    [appData.thoughts],
  );

  const keptTodayCount = useMemo(
    () => getKeptThoughtsCount(appData),
    [appData],
  );

  const anyOverlayOpen =
    soundSheetOpen ||
    thoughtBoxOpen ||
    settingsOpen ||
    pendingMemory !== null ||
    guard.showReturnNudge;

  // Desktop keyboard shortcuts (guarded outside inputs, textareas, modifiers, overlays).
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (target.isContentEditable) return true;
      return (
        target.closest('input, textarea, select, [contenteditable="true"]') !==
        null
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (anyOverlayOpen || screen !== 'focus') return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (isTypingTarget(event.target)) return;

      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        handleTogglePause();
        return;
      }

      if (event.key.toLowerCase() === 'c') {
        event.preventDefault();
        handleOpenThought();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [anyOverlayOpen, handleOpenThought, handleTogglePause, screen]);

  const activeNavTab: NavTab = screen === 'moments' ? 'moments' : 'focus';
  const showBottomNav = screen === 'setup' || screen === 'moments';

  return (
    <div className="min-h-[100dvh] bg-canvas text-ink">
      {isDesktop && (
        <DesktopTopBar
          theme={theme}
          activeTab={activeNavTab}
          layoutMode={desktopLayout}
          soundOpen={soundSheetOpen}
          onSelectFocus={handleSelectFocusNav}
          onSelectSound={handleOpenSound}
          onSelectMoments={handleSelectMomentsNav}
          onToggleLayout={handleToggleDesktopLayout}
          onToggleTheme={handleToggleTheme}
          onOpenSettings={handleOpenSettings}
        />
      )}

      <main>
        {isDesktop && (screen === 'setup' || screen === 'focus') && (
          desktopLayout === 'bento' ? (
            <DesktopBentoWorkspace
              phase={screen}
              theme={theme}
              data={appData}
              dailyGoalMinutes={dailyGoalMinutes}
              defaultMinutes={appData.settings.defaultMinutes}
              lastNextStep={setupIntention}
              mode={timer.mode}
              intention={activeSessionRef.current?.intention ?? ''}
              remainingSeconds={timer.remainingSeconds}
              elapsedSeconds={timer.elapsedSeconds}
              progress={timer.progress}
              isPaused={timer.isPaused}
              soundLevels={soundLevels}
              reducedMotion={reducedMotion}
              onStart={startFocusSession}
              onQuickStart={startFocusSession}
              onArriveBreath={handleArriveBreath}
              onMinutesChange={handleMinutesChange}
              onTogglePause={handleTogglePause}
              onFinishEarly={handleFinishEarly}
              onChangeSoundChannel={setSoundChannel}
              onToggleSoundMute={toggleSoundMute}
              onOpenThought={handleOpenThought}
              onSelectMoments={handleSelectMomentsNav}
            />
          ) : (
            <DesktopFocusSanctuary
              phase={screen}
              theme={theme}
              defaultMinutes={appData.settings.defaultMinutes}
              lastNextStep={setupIntention}
              mode={timer.mode}
              intention={activeSessionRef.current?.intention ?? ''}
              remainingSeconds={timer.remainingSeconds}
              elapsedSeconds={timer.elapsedSeconds}
              progress={timer.progress}
              isPaused={timer.isPaused}
              soundLevels={soundLevels}
              reducedMotion={reducedMotion}
              onStart={startFocusSession}
              onQuickStart={startFocusSession}
              onArriveBreath={handleArriveBreath}
              onBadDay={handleBadDayStart}
              onMinutesChange={handleMinutesChange}
              onTogglePause={handleTogglePause}
              onFinishEarly={handleFinishEarly}
              onOpenSound={handleOpenSound}
              onOpenThought={handleOpenThought}
              onOpenUrgeWait={handleOpenUrgeFromFocus}
            />
          )
        )}

        {!isDesktop && screen === 'setup' && (
          <ArriveSetup
            theme={theme}
            onToggleTheme={handleToggleTheme}
            defaultMinutes={appData.settings.defaultMinutes}
            lastNextStep={setupIntention}
            reducedMotion={reducedMotion}
            onStart={startFocusSession}
            onQuickStart={startFocusSession}
            onArriveBreath={handleArriveBreath}
            onBadDay={handleBadDayStart}
            onMinutesChange={handleMinutesChange}
          />
        )}

        {!isDesktop && screen === 'focus' && (
          <QuietFocus
            theme={theme}
            mode={timer.mode}
            intention={activeSessionRef.current?.intention ?? ''}
            remainingSeconds={timer.remainingSeconds}
            elapsedSeconds={timer.elapsedSeconds}
            progress={timer.progress}
            isPaused={timer.isPaused}
            soundLevels={soundLevels}
            reducedMotion={reducedMotion}
            disableShortcuts
            onTogglePause={handleTogglePause}
            onFinishEarly={handleFinishEarly}
            onOpenSound={handleOpenSound}
            onOpenThought={handleOpenThought}
            onOpenUrgeWait={handleOpenUrgeFromFocus}
          />
        )}

        {screen === 'breath' && (
          <MindfulBreath
            theme={theme}
            purpose={breathPurpose}
            breathMode={appData.settings.breathMode}
            onBreathModeChange={handleBreathModeChange}
            reducedMotion={reducedMotion}
            cuesEnabled={breathCuesEnabled}
            onToggleCues={setBreathCuesEnabled}
            onCueChange={handleBreathCueChange}
            onComplete={handleBreathComplete}
            onSkip={handleBreathSkip}
            onBadDay={handleBadDayStart}
            soundLevels={soundLevels}
            defaultMinutes={appData.settings.defaultMinutes}
            onOpenSound={handleOpenSound}
          />
        )}

        {screen === 'moments' && (
          <ClarityDashboard
            data={appData}
            dailyGoalMinutes={dailyGoalMinutes}
            reducedMotion={reducedMotion}
            onOpenSettings={handleOpenSettings}
            onStartTwoMin={handleStartTwoMinFromClarity}
            onLetGoThought={handleLetGoThought}
          />
        )}
      </main>

      <BottomPillNav
        activeTab={activeNavTab}
        visible={showBottomNav}
        soundOpen={soundSheetOpen}
        reducedMotion={reducedMotion}
        onSelectFocus={handleSelectFocusNav}
        onSelectSound={handleOpenSound}
        onSelectMoments={handleSelectMomentsNav}
      />

      <SoundMixerSheet
        open={soundSheetOpen}
        levels={soundLevels}
        reducedMotion={reducedMotion}
        activePresetId={sound.activePresetId}
        onClose={handleCloseSound}
        onChangeChannel={setSoundChannel}
        onToggleMute={toggleSoundMute}
        onSelectPreset={applySoundPreset}
      />

      <ThoughtBoxDrawer
        open={thoughtBoxOpen}
        openCount={thoughtOpenCount}
        antiCheckPrompt={appData.settings.trustReminderEnabled}
        reducedMotion={reducedMotion}
        onClose={handleCloseThought}
        onSaveThought={handleSaveThought}
      />

      <MemoryCompleteModal
        open={pendingMemory !== null}
        elapsedMinutes={pendingMemory?.elapsedMinutes ?? 0}
        partial={pendingMemory?.partial ?? false}
        unlockedCharmIds={previewUnlockedCharmIds}
        parkedThoughts={parkedThoughts}
        keptCount={keptTodayCount}
        initialNextStep={appData.lastNextStep}
        reducedMotion={reducedMotion}
        onSave={handleSaveMemory}
        onSkip={handleSkipMemory}
        onTriageThought={handleTriageThought}
      />

      <SettingsSheet
        open={settingsOpen}
        data={appData}
        dailyGoalMinutes={dailyGoalMinutes}
        reducedMotion={reducedMotion}
        onClose={handleCloseSettings}
        onUpdateSettings={handleUpdateSettings}
        onRestoreData={handleRestoreData}
      />

      <ReturnGuardOverlay
        open={guard.showReturnNudge && screen === 'focus' && !pendingMemory}
        reducedMotion={reducedMotion}
        onReturn={guard.dismissReturnNudge}
      />
    </div>
  );
}
