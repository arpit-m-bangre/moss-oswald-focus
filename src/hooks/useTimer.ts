import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MVD_MINUTES,
  STARTER_MINUTES,
  URGE_WAIT_SECONDS,
} from '../constants';
import type { SessionMode } from '../types';
import {
  getElapsedMinutes,
  getElapsedMs,
  getProgress,
  getRemainingMs,
  getRemainingSeconds,
  minutesToMs,
} from '../utils/timerMath';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerConfig {
  mode?: SessionMode;
  minutes?: number;
}

export interface TimerFinishResult {
  elapsedMinutes: number;
  plannedMinutes: number;
  mode: SessionMode;
  isPartial: boolean;
}

export interface UseTimerOptions {
  initialMode?: SessionMode;
  initialMinutes?: number;
  tickMs?: number;
  onComplete?: (result: TimerFinishResult) => void;
  now?: () => number;
}

export interface UseTimerResult {
  mode: SessionMode;
  status: TimerStatus;
  plannedMinutes: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  elapsedMinutes: number;
  progress: number;
  targetEndMs: number | null;
  startedAtMs: number | null;
  isRunning: boolean;
  isPaused: boolean;
  isComplete: boolean;
  start: (config?: TimerConfig) => void;
  pause: () => void;
  resume: () => void;
  finishEarly: () => TimerFinishResult;
  reset: (config?: TimerConfig) => void;
  syncNow: () => void;
}

interface TimerSnapshot {
  mode: SessionMode;
  status: TimerStatus;
  plannedMinutes: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  elapsedMinutes: number;
  progress: number;
  targetEndMs: number | null;
  startedAtMs: number | null;
}

interface TimerSessionRef {
  mode: SessionMode;
  status: TimerStatus;
  configuredMinutes: number;
  totalMs: number;
  plannedMinutes: number;
  startedAtMs: number | null;
  targetEndMs: number | null;
  accumulatedElapsedMs: number;
  legStartMs: number | null;
  pausedRemainingMs: number;
  finalElapsedMs: number;
  finalRemainingMs: number;
  completedFired: boolean;
}

const DEFAULT_MINUTES = 25;
const DEFAULT_TICK_MS = 250;

function sanitizeMinutes(minutes: number | undefined, fallback: number): number {
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    return fallback;
  }
  return minutes;
}

function resolveDuration(
  mode: SessionMode,
  configuredMinutes: number,
): { totalMs: number; plannedMinutes: number } {
  switch (mode) {
    case 'starter':
      return {
        totalMs: minutesToMs(STARTER_MINUTES),
        plannedMinutes: STARTER_MINUTES,
      };
    case 'urge':
      return {
        totalMs: URGE_WAIT_SECONDS * 1000,
        plannedMinutes: URGE_WAIT_SECONDS / 60,
      };
    case 'mvd':
      return {
        totalMs: minutesToMs(MVD_MINUTES),
        plannedMinutes: MVD_MINUTES,
      };
    case 'stopwatch':
      return {
        totalMs: 0,
        plannedMinutes: 0,
      };
    case 'timer':
    default: {
      const safeMinutes = sanitizeMinutes(configuredMinutes, DEFAULT_MINUTES);
      return {
        totalMs: minutesToMs(safeMinutes),
        plannedMinutes: safeMinutes,
      };
    }
  }
}

function computeMetrics(
  session: TimerSessionRef,
  nowMs: number,
): { elapsedMs: number; remainingMs: number } {
  const isStopwatch = session.mode === 'stopwatch';

  if (session.status === 'idle') {
    return {
      elapsedMs: 0,
      remainingMs: isStopwatch ? 0 : session.totalMs,
    };
  }

  if (session.status === 'completed') {
    return {
      elapsedMs: session.finalElapsedMs,
      remainingMs: isStopwatch ? 0 : session.finalRemainingMs,
    };
  }

  if (session.status === 'paused') {
    if (isStopwatch) {
      return {
        elapsedMs: session.accumulatedElapsedMs,
        remainingMs: 0,
      };
    }
    const remainingMs = Math.max(0, Math.min(session.totalMs, session.pausedRemainingMs));
    return {
      elapsedMs: getElapsedMs(session.totalMs, remainingMs),
      remainingMs,
    };
  }

  // status === 'running'
  if (isStopwatch) {
    const legElapsed = Math.max(0, nowMs - (session.legStartMs ?? nowMs));
    return {
      elapsedMs: session.accumulatedElapsedMs + legElapsed,
      remainingMs: 0,
    };
  }

  const remainingMs = getRemainingMs(session.targetEndMs ?? nowMs, nowMs);
  return {
    elapsedMs: getElapsedMs(session.totalMs, remainingMs),
    remainingMs,
  };
}

function buildSnapshot(session: TimerSessionRef, nowMs: number): TimerSnapshot {
  const { elapsedMs, remainingMs } = computeMetrics(session, nowMs);
  const isStopwatch = session.mode === 'stopwatch';
  const remainingSeconds = isStopwatch
    ? 0
    : session.status === 'running'
      ? getRemainingSeconds(session.targetEndMs ?? nowMs, nowMs)
      : Math.ceil(remainingMs / 1000);

  return {
    mode: session.mode,
    status: session.status,
    plannedMinutes: session.plannedMinutes,
    remainingSeconds,
    elapsedSeconds: Math.floor(elapsedMs / 1000),
    elapsedMinutes: getElapsedMinutes(elapsedMs),
    progress: isStopwatch ? 0 : getProgress(session.totalMs, remainingMs),
    targetEndMs: session.targetEndMs,
    startedAtMs: session.startedAtMs,
  };
}

function isSameSnapshot(a: TimerSnapshot, b: TimerSnapshot): boolean {
  return (
    a.mode === b.mode &&
    a.status === b.status &&
    a.plannedMinutes === b.plannedMinutes &&
    a.remainingSeconds === b.remainingSeconds &&
    a.elapsedSeconds === b.elapsedSeconds &&
    a.elapsedMinutes === b.elapsedMinutes &&
    Math.round(a.progress * 1000) === Math.round(b.progress * 1000) &&
    a.targetEndMs === b.targetEndMs &&
    a.startedAtMs === b.startedAtMs
  );
}

function createSessionState(
  mode: SessionMode,
  configuredMinutes: number,
): TimerSessionRef {
  const safeMinutes = sanitizeMinutes(configuredMinutes, DEFAULT_MINUTES);
  const { totalMs, plannedMinutes } = resolveDuration(mode, safeMinutes);
  return {
    mode,
    status: 'idle',
    configuredMinutes: safeMinutes,
    totalMs,
    plannedMinutes,
    startedAtMs: null,
    targetEndMs: null,
    accumulatedElapsedMs: 0,
    legStartMs: null,
    pausedRemainingMs: totalMs,
    finalElapsedMs: 0,
    finalRemainingMs: totalMs,
    completedFired: false,
  };
}

/**
 * Timestamp-driven timer supporting countdown modes, quick starts, urge wait,
 * minimum viable day reset, and stopwatch without drift across device sleep.
 */
export function useTimer({
  initialMode = 'timer',
  initialMinutes = DEFAULT_MINUTES,
  tickMs = DEFAULT_TICK_MS,
  onComplete,
  now = Date.now,
}: UseTimerOptions = {}): UseTimerResult {
  const nowRef = useRef(now);
  const onCompleteRef = useRef(onComplete);
  nowRef.current = now;
  onCompleteRef.current = onComplete;

  const sessionRef = useRef<TimerSessionRef>(
    createSessionState(initialMode, initialMinutes),
  );

  const [snapshot, setSnapshot] = useState<TimerSnapshot>(() =>
    buildSnapshot(sessionRef.current, nowRef.current()),
  );

  const commitSnapshot = useCallback((nowMs: number) => {
    const next = buildSnapshot(sessionRef.current, nowMs);
    setSnapshot((prev) => (isSameSnapshot(prev, next) ? prev : next));
  }, []);

  const syncNow = useCallback(() => {
    const session = sessionRef.current;
    if (session.status !== 'running') return;

    const currentMs = nowRef.current();
    if (session.mode !== 'stopwatch') {
      const remainingMs = getRemainingMs(session.targetEndMs ?? currentMs, currentMs);
      if (remainingMs <= 0) {
        session.status = 'completed';
        session.targetEndMs = null;
        session.finalElapsedMs = session.totalMs;
        session.finalRemainingMs = 0;
        session.pausedRemainingMs = 0;
        commitSnapshot(currentMs);

        if (!session.completedFired) {
          session.completedFired = true;
          onCompleteRef.current?.({
            elapsedMinutes: getElapsedMinutes(session.totalMs),
            plannedMinutes: session.plannedMinutes,
            mode: session.mode,
            isPartial: false,
          });
        }
        return;
      }
    }

    commitSnapshot(currentMs);
  }, [commitSnapshot]);

  const start = useCallback(
    (config?: TimerConfig) => {
      const prev = sessionRef.current;
      const nextMode = config?.mode ?? prev.mode;
      const nextConfiguredMinutes = sanitizeMinutes(
        config?.minutes,
        prev.configuredMinutes,
      );
      const { totalMs, plannedMinutes } = resolveDuration(
        nextMode,
        nextConfiguredMinutes,
      );
      const currentMs = nowRef.current();

      sessionRef.current = {
        mode: nextMode,
        status: 'running',
        configuredMinutes: nextConfiguredMinutes,
        totalMs,
        plannedMinutes,
        startedAtMs: currentMs,
        targetEndMs: nextMode === 'stopwatch' ? null : currentMs + totalMs,
        accumulatedElapsedMs: 0,
        legStartMs: nextMode === 'stopwatch' ? currentMs : null,
        pausedRemainingMs: totalMs,
        finalElapsedMs: 0,
        finalRemainingMs: totalMs,
        completedFired: false,
      };

      commitSnapshot(currentMs);
    },
    [commitSnapshot],
  );

  const pause = useCallback(() => {
    const session = sessionRef.current;
    if (session.status !== 'running') return;

    const currentMs = nowRef.current();
    const { elapsedMs, remainingMs } = computeMetrics(session, currentMs);

    if (session.mode === 'stopwatch') {
      session.accumulatedElapsedMs = elapsedMs;
      session.legStartMs = null;
    } else {
      session.pausedRemainingMs = remainingMs;
      session.targetEndMs = null;
    }

    session.status = 'paused';
    commitSnapshot(currentMs);
  }, [commitSnapshot]);

  const resume = useCallback(() => {
    const session = sessionRef.current;
    if (session.status !== 'paused') return;

    const currentMs = nowRef.current();
    if (session.mode === 'stopwatch') {
      session.legStartMs = currentMs;
    } else {
      session.targetEndMs = currentMs + session.pausedRemainingMs;
    }

    session.status = 'running';
    commitSnapshot(currentMs);
  }, [commitSnapshot]);

  const finishEarly = useCallback((): TimerFinishResult => {
    const session = sessionRef.current;
    const currentMs = nowRef.current();
    const isStopwatch = session.mode === 'stopwatch';

    if (session.status === 'completed') {
      return {
        elapsedMinutes: getElapsedMinutes(session.finalElapsedMs),
        plannedMinutes: session.plannedMinutes,
        mode: session.mode,
        isPartial: !isStopwatch && session.finalRemainingMs > 0,
      };
    }

    const { elapsedMs, remainingMs } = computeMetrics(session, currentMs);
    const isPartial = !isStopwatch && remainingMs > 0;

    session.status = 'completed';
    session.targetEndMs = null;
    session.legStartMs = null;
    session.accumulatedElapsedMs = isStopwatch ? elapsedMs : 0;
    session.pausedRemainingMs = isStopwatch ? 0 : remainingMs;
    session.finalElapsedMs = elapsedMs;
    session.finalRemainingMs = isStopwatch ? 0 : remainingMs;
    session.completedFired = true;

    commitSnapshot(currentMs);

    return {
      elapsedMinutes: getElapsedMinutes(elapsedMs),
      plannedMinutes: session.plannedMinutes,
      mode: session.mode,
      isPartial,
    };
  }, [commitSnapshot]);

  const reset = useCallback(
    (config?: TimerConfig) => {
      const prev = sessionRef.current;
      const nextMode = config?.mode ?? prev.mode;
      const nextMinutes = sanitizeMinutes(config?.minutes, prev.configuredMinutes);
      sessionRef.current = createSessionState(nextMode, nextMinutes);
      commitSnapshot(nowRef.current());
    },
    [commitSnapshot],
  );

  useEffect(() => {
    if (snapshot.status !== 'running') return;
    const intervalMs =
      Number.isFinite(tickMs) && tickMs > 0 ? tickMs : DEFAULT_TICK_MS;
    const timerId = window.setInterval(syncNow, intervalMs);
    return () => {
      window.clearInterval(timerId);
    };
  }, [snapshot.status, syncNow, tickMs]);

  return {
    ...snapshot,
    isRunning: snapshot.status === 'running',
    isPaused: snapshot.status === 'paused',
    isComplete: snapshot.status === 'completed',
    start,
    pause,
    resume,
    finishEarly,
    reset,
    syncNow,
  };
}
