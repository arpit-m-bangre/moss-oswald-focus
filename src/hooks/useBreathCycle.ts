import { useCallback, useEffect, useRef, useState } from 'react';
import { BREATH_PATTERNS } from '../constants';
import type { BreathMode } from '../types';

export type BreathPhase = 'inhale' | 'hold' | 'exhale';

export interface BreathPhaseInfo {
  mode: BreathMode;
  label: string;
  durationSec: number;
  cycleCount: number;
}

export interface UseBreathCycleOptions {
  mode: BreathMode;
  running: boolean;
  onPhaseChange?: (phase: BreathPhase, info: BreathPhaseInfo) => void;
  tickMs?: number;
  now?: () => number;
}

export interface UseBreathCycleResult {
  mode: BreathMode;
  phase: BreathPhase;
  phaseLabel: string;
  phaseDurationSec: number;
  phaseElapsedMs: number;
  phaseProgress: number;
  cycleCount: number;
  elapsedSeconds: number;
  reset: () => void;
}

interface BreathSnapshot {
  phase: BreathPhase;
  phaseLabel: string;
  phaseDurationSec: number;
  phaseElapsedMs: number;
  phaseProgress: number;
  cycleCount: number;
  elapsedSeconds: number;
}

const DEFAULT_TICK_MS = 100;

function getPhaseLabel(mode: BreathMode, phase: BreathPhase): string {
  if (phase === 'inhale') return 'Inhale';
  if (phase === 'hold') return mode === 'stress' ? 'Top up' : 'Hold';
  return 'Exhale';
}

function computeBreathSnapshot(mode: BreathMode, elapsedMs: number): BreathSnapshot {
  const pattern = BREATH_PATTERNS[mode];
  const inhaleMs = pattern.inhaleSec * 1000;
  const holdMs = pattern.holdSec * 1000;
  const exhaleMs = pattern.exhaleSec * 1000;
  const cycleMs = inhaleMs + holdMs + exhaleMs;

  const safeElapsedMs = Number.isFinite(elapsedMs) && elapsedMs > 0 ? elapsedMs : 0;
  const cycleCount = cycleMs > 0 ? Math.floor(safeElapsedMs / cycleMs) : 0;
  const posInCycle = cycleMs > 0 ? safeElapsedMs % cycleMs : 0;

  let phase: BreathPhase;
  let phaseDurationMs: number;
  let phaseElapsedMs: number;

  if (posInCycle < inhaleMs) {
    phase = 'inhale';
    phaseDurationMs = inhaleMs;
    phaseElapsedMs = posInCycle;
  } else if (posInCycle < inhaleMs + holdMs) {
    phase = 'hold';
    phaseDurationMs = holdMs;
    phaseElapsedMs = posInCycle - inhaleMs;
  } else {
    phase = 'exhale';
    phaseDurationMs = exhaleMs;
    phaseElapsedMs = posInCycle - inhaleMs - holdMs;
  }

  const phaseProgress =
    phaseDurationMs > 0
      ? Math.min(1, Math.max(0, phaseElapsedMs / phaseDurationMs))
      : 0;

  return {
    phase,
    phaseLabel: getPhaseLabel(mode, phase),
    phaseDurationSec: phaseDurationMs / 1000,
    phaseElapsedMs,
    phaseProgress,
    cycleCount,
    elapsedSeconds: Math.floor(safeElapsedMs / 1000),
  };
}

/**
 * Timestamp-driven breathing cycle engine for:
 * - `calm`: 4s Inhale -> 4s Hold -> 4s Exhale (12s total)
 * - `stress`: 2s Inhale -> 1s Top up -> 6s Exhale (9s total)
 */
export function useBreathCycle({
  mode,
  running,
  onPhaseChange,
  tickMs = DEFAULT_TICK_MS,
  now = Date.now,
}: UseBreathCycleOptions): UseBreathCycleResult {
  const nowRef = useRef(now);
  const onPhaseChangeRef = useRef(onPhaseChange);
  nowRef.current = now;
  onPhaseChangeRef.current = onPhaseChange;

  const accumulatedMsRef = useRef<number>(0);
  const legStartMsRef = useRef<number | null>(null);
  const lastPhaseKeyRef = useRef<string | null>(null);
  const modeRef = useRef<BreathMode>(mode);

  const [snapshot, setSnapshot] = useState<BreathSnapshot>(() =>
    computeBreathSnapshot(mode, 0),
  );

  const emitIfPhaseChanged = useCallback(
    (targetMode: BreathMode, next: BreathSnapshot) => {
      const key = `${targetMode}:${next.cycleCount}:${next.phase}`;
      if (lastPhaseKeyRef.current === key) return;
      lastPhaseKeyRef.current = key;
      onPhaseChangeRef.current?.(next.phase, {
        mode: targetMode,
        label: next.phaseLabel,
        durationSec: next.phaseDurationSec,
        cycleCount: next.cycleCount,
      });
    },
    [],
  );

  const reset = useCallback(() => {
    accumulatedMsRef.current = 0;
    legStartMsRef.current = running ? nowRef.current() : null;
    lastPhaseKeyRef.current = null;
    const next = computeBreathSnapshot(modeRef.current, 0);
    setSnapshot(next);
    if (running) {
      emitIfPhaseChanged(modeRef.current, next);
    }
  }, [emitIfPhaseChanged, running]);

  // Reset cycle cleanly when switching breathing patterns.
  useEffect(() => {
    const modeChanged = modeRef.current !== mode;
    if (modeChanged) {
      modeRef.current = mode;
      accumulatedMsRef.current = 0;
      legStartMsRef.current = null;
      lastPhaseKeyRef.current = null;
    }

    if (!running) {
      setSnapshot(computeBreathSnapshot(mode, accumulatedMsRef.current));
      return;
    }

    const startMs = nowRef.current();
    legStartMsRef.current = startMs;

    const initial = computeBreathSnapshot(mode, accumulatedMsRef.current);
    setSnapshot(initial);
    emitIfPhaseChanged(mode, initial);

    const intervalMs =
      Number.isFinite(tickMs) && tickMs > 0 ? tickMs : DEFAULT_TICK_MS;

    const timerId = window.setInterval(() => {
      const currentLeg = legStartMsRef.current ?? startMs;
      const totalElapsedMs =
        accumulatedMsRef.current + Math.max(0, nowRef.current() - currentLeg);
      const next = computeBreathSnapshot(mode, totalElapsedMs);
      setSnapshot(next);
      emitIfPhaseChanged(mode, next);
    }, intervalMs);

    return () => {
      window.clearInterval(timerId);
      if (legStartMsRef.current !== null) {
        accumulatedMsRef.current += Math.max(
          0,
          nowRef.current() - legStartMsRef.current,
        );
        legStartMsRef.current = null;
      }
    };
  }, [emitIfPhaseChanged, mode, running, tickMs]);

  return {
    mode,
    ...snapshot,
    reset,
  };
}
