import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearBackHandlers,
  dispatchBackButton,
  pushBackHandler,
  resetBackButtonBridge,
  setBackButtonBridge,
  useBackButton,
} from '../hooks/useBackButton';
import { useBreathCycle, type BreathPhase } from '../hooks/useBreathCycle';
import { useTimer, type TimerFinishResult } from '../hooks/useTimer';

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts, pauses, resumes, and preserves exact remaining time', () => {
    let clock = 1_700_000_000_000;
    const { result } = renderHook(() =>
      useTimer({
        initialMode: 'timer',
        initialMinutes: 25,
        now: () => clock,
      }),
    );

    expect(result.current.status).toBe('idle');
    expect(result.current.remainingSeconds).toBe(25 * 60);

    act(() => {
      result.current.start();
    });
    expect(result.current.status).toBe('running');
    expect(result.current.targetEndMs).toBe(clock + 25 * 60_000);

    // Run 8m 15s then pause.
    act(() => {
      clock += 8 * 60_000 + 15_000;
      vi.advanceTimersByTime(250);
    });
    expect(result.current.remainingSeconds).toBe(16 * 60 + 45);

    act(() => {
      result.current.pause();
    });
    expect(result.current.status).toBe('paused');

    // Time passes while paused -> remaining must not change.
    act(() => {
      clock += 10 * 60_000;
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remainingSeconds).toBe(16 * 60 + 45);

    // Resume and run 45s -> 16:00 left, 9m elapsed.
    act(() => {
      result.current.resume();
    });
    expect(result.current.status).toBe('running');

    act(() => {
      clock += 45_000;
      vi.advanceTimersByTime(250);
    });
    expect(result.current.remainingSeconds).toBe(16 * 60);
    expect(result.current.elapsedSeconds).toBe(9 * 60);
  });

  it('stays accurate across a simulated sleep jump and completes once', () => {
    let clock = 1_700_000_000_000;
    const onComplete = vi.fn<(result: TimerFinishResult) => void>();

    const { result } = renderHook(() =>
      useTimer({
        initialMode: 'timer',
        initialMinutes: 25,
        onComplete,
        now: () => clock,
      }),
    );

    act(() => {
      result.current.start();
    });

    // Simulate phone sleeping for 5 minutes without interval ticks.
    act(() => {
      clock += 5 * 60_000;
      result.current.syncNow();
    });
    expect(result.current.remainingSeconds).toBe(20 * 60);
    expect(result.current.progress).toBeCloseTo(0.2, 3);
    expect(onComplete).not.toHaveBeenCalled();

    // Jump past target end time.
    act(() => {
      clock += 25 * 60_000;
      vi.advanceTimersByTime(250);
    });
    expect(result.current.status).toBe('completed');
    expect(result.current.isComplete).toBe(true);
    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.progress).toBe(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({
      elapsedMinutes: 25,
      plannedMinutes: 25,
      mode: 'timer',
      isPartial: false,
    });
  });

  it('returns exact partial credit from finishEarly()', () => {
    let clock = 1_700_000_000_000;
    const { result } = renderHook(() =>
      useTimer({
        initialMode: 'timer',
        initialMinutes: 25,
        now: () => clock,
      }),
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      clock += 11 * 60_000;
    });

    let finishResult: TimerFinishResult | undefined;
    act(() => {
      finishResult = result.current.finishEarly();
    });

    expect(finishResult).toEqual({
      elapsedMinutes: 11,
      plannedMinutes: 25,
      mode: 'timer',
      isPartial: true,
    });
    expect(result.current.status).toBe('completed');
    expect(result.current.isComplete).toBe(true);
  });

  it('supports starter (2m), urge (90s), mvd (3m), and stopwatch modes', () => {
    let clock = 1_700_000_000_000;
    const { result } = renderHook(() =>
      useTimer({
        initialMode: 'starter',
        now: () => clock,
      }),
    );

    expect(result.current.remainingSeconds).toBe(120);
    expect(result.current.plannedMinutes).toBe(2);

    act(() => {
      result.current.reset({ mode: 'urge' });
    });
    expect(result.current.remainingSeconds).toBe(90);
    expect(result.current.plannedMinutes).toBe(1.5);

    act(() => {
      result.current.reset({ mode: 'mvd' });
    });
    expect(result.current.remainingSeconds).toBe(180);
    expect(result.current.plannedMinutes).toBe(3);

    act(() => {
      result.current.start({ mode: 'stopwatch' });
    });
    act(() => {
      clock += 125_000;
      vi.advanceTimersByTime(250);
    });
    expect(result.current.mode).toBe('stopwatch');
    expect(result.current.elapsedSeconds).toBe(125);
    expect(result.current.remainingSeconds).toBe(0);

    let finishResult: TimerFinishResult | undefined;
    act(() => {
      finishResult = result.current.finishEarly();
    });
    expect(finishResult).toEqual({
      elapsedMinutes: 2.1,
      plannedMinutes: 0,
      mode: 'stopwatch',
      isPartial: false,
    });
  });

  it('clears its interval cleanly on unmount', () => {
    const clearSpy = vi.spyOn(window, 'clearInterval');
    const { result, unmount } = renderHook(() => useTimer({ initialMinutes: 5 }));

    act(() => {
      result.current.start();
    });

    unmount();
    expect(clearSpy).toHaveBeenCalled();
    clearSpy.mockRestore();
  });
});

describe('useBreathCycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('drives calm 4-4-4 timings and fires onPhaseChange once per transition', () => {
    let clock = 1_000;
    const transitions: BreathPhase[] = [];

    const { result } = renderHook(() =>
      useBreathCycle({
        mode: 'calm',
        running: true,
        now: () => clock,
        onPhaseChange: (phase) => transitions.push(phase),
      }),
    );

    expect(result.current.phase).toBe('inhale');
    expect(result.current.phaseLabel).toBe('Inhale');
    expect(result.current.phaseDurationSec).toBe(4);

    act(() => {
      clock += 4_000;
      vi.advanceTimersByTime(100);
    });
    expect(result.current.phase).toBe('hold');
    expect(result.current.phaseLabel).toBe('Hold');
    expect(result.current.phaseDurationSec).toBe(4);

    act(() => {
      clock += 4_000;
      vi.advanceTimersByTime(100);
    });
    expect(result.current.phase).toBe('exhale');
    expect(result.current.phaseLabel).toBe('Exhale');
    expect(result.current.phaseDurationSec).toBe(4);

    // Complete cycle -> cycleCount increments and returns to inhale.
    act(() => {
      clock += 4_000;
      vi.advanceTimersByTime(100);
    });
    expect(result.current.phase).toBe('inhale');
    expect(result.current.cycleCount).toBe(1);
    expect(transitions).toEqual(['inhale', 'hold', 'exhale', 'inhale']);
  });

  it('drives quick stress 2-1-6 timings with Top up label', () => {
    let clock = 1_000;
    const transitions: string[] = [];

    const { result } = renderHook(() =>
      useBreathCycle({
        mode: 'stress',
        running: true,
        now: () => clock,
        onPhaseChange: (_phase, info) => transitions.push(info.label),
      }),
    );

    expect(result.current.phase).toBe('inhale');
    expect(result.current.phaseDurationSec).toBe(2);

    act(() => {
      clock += 2_000;
      vi.advanceTimersByTime(100);
    });
    expect(result.current.phase).toBe('hold');
    expect(result.current.phaseLabel).toBe('Top up');
    expect(result.current.phaseDurationSec).toBe(1);

    act(() => {
      clock += 1_000;
      vi.advanceTimersByTime(100);
    });
    expect(result.current.phase).toBe('exhale');
    expect(result.current.phaseDurationSec).toBe(6);

    act(() => {
      clock += 6_000;
      vi.advanceTimersByTime(100);
    });
    expect(result.current.phase).toBe('inhale');
    expect(result.current.cycleCount).toBe(1);
    expect(transitions).toEqual(['Inhale', 'Top up', 'Exhale', 'Inhale']);
  });
});

describe('useBackButton LIFO stack', () => {
  afterEach(() => {
    clearBackHandlers();
    resetBackButtonBridge();
  });

  it('invokes handlers in LIFO order and respects false passthrough', () => {
    const calls: string[] = [];

    const removeBase = pushBackHandler(() => {
      calls.push('base');
      return true;
    });
    const removeMid = pushBackHandler(() => {
      calls.push('mid-pass');
      return false;
    });
    const removeTop = pushBackHandler(() => {
      calls.push('top');
    });

    expect(dispatchBackButton()).toBe(true);
    expect(calls).toEqual(['top']);

    removeTop();
    expect(dispatchBackButton()).toBe(true);
    expect(calls).toEqual(['top', 'mid-pass', 'base']);

    removeMid();
    removeBase();
    expect(dispatchBackButton()).toBe(false);
  });

  it('registers via hook without reordering on re-render and integrates bridge slot', () => {
    const calls: string[] = [];
    const holder: { cb: (() => void) | null } = { cb: null };
    const removeListener = vi.fn();

    setBackButtonBridge({
      addBackButtonListener(handler) {
        holder.cb = handler;
        return { remove: removeListener };
      },
    });

    const { rerender, unmount } = renderHook(
      ({ label }) => useBackButton(() => { calls.push(label); }, true),
      { initialProps: { label: 'first' } },
    );

    const removeSecond = pushBackHandler(() => {
      calls.push('second');
      return true;
    });

    rerender({ label: 'first-updated' });

    expect(holder.cb).not.toBeNull();
    holder.cb?.();
    expect(calls).toEqual(['second']);

    removeSecond();
    holder.cb?.();
    expect(calls).toEqual(['second', 'first-updated']);

    unmount();
    resetBackButtonBridge();
    expect(removeListener).toHaveBeenCalledTimes(1);
  });
});
