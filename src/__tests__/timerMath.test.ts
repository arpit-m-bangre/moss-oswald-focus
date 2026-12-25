import { describe, expect, it } from 'vitest';
import {
  formatClock,
  getElapsedMinutes,
  getElapsedMs,
  getProgress,
  getRemainingMs,
  getRemainingSeconds,
  minutesToMs,
} from '../utils/timerMath';

describe('timerMath', () => {
  describe('minutesToMs', () => {
    it('converts positive minutes to milliseconds', () => {
      expect(minutesToMs(2)).toBe(120_000);
      expect(minutesToMs(25)).toBe(1_500_000);
      expect(minutesToMs(1.5)).toBe(90_000);
    });

    it('returns 0 for zero, negative, or non-finite values', () => {
      expect(minutesToMs(0)).toBe(0);
      expect(minutesToMs(-5)).toBe(0);
      expect(minutesToMs(Number.NaN)).toBe(0);
      expect(minutesToMs(Number.POSITIVE_INFINITY)).toBe(0);
    });
  });

  describe('sleep/background jump & remaining time', () => {
    it('computes exact remaining time after a simulated 5-minute sleep/background jump', () => {
      const startMs = 1_700_000_000_000;
      const totalMs = minutesToMs(25);
      const targetEndMs = startMs + totalMs;

      // App goes to background right at start and wakes up 5 minutes later.
      const wakeMs = startMs + minutesToMs(5);

      const remainingMs = getRemainingMs(targetEndMs, wakeMs);
      expect(remainingMs).toBe(minutesToMs(20));
      expect(getRemainingSeconds(targetEndMs, wakeMs)).toBe(20 * 60);
      expect(getElapsedMinutes(getElapsedMs(totalMs, remainingMs))).toBe(5);
      expect(getProgress(totalMs, remainingMs)).toBeCloseTo(0.2, 6);
    });

    it('clamps remaining time to 0 when wakeup passes targetEndMs', () => {
      const startMs = 1_700_000_000_000;
      const targetEndMs = startMs + minutesToMs(25);
      const lateWakeMs = targetEndMs + minutesToMs(5);

      expect(getRemainingMs(targetEndMs, lateWakeMs)).toBe(0);
      expect(getRemainingSeconds(targetEndMs, lateWakeMs)).toBe(0);
      expect(getProgress(minutesToMs(25), 0)).toBe(1);
    });

    it('rounds partial seconds up for display so 00:00 appears only when finished', () => {
      expect(getRemainingSeconds(10_000, 9_999)).toBe(1);
      expect(getRemainingSeconds(10_000, 9_000)).toBe(1);
      expect(getRemainingSeconds(10_000, 8_999)).toBe(2);
      expect(getRemainingSeconds(10_000, 10_000)).toBe(0);
    });

    it('handles non-finite timestamps safely', () => {
      expect(getRemainingMs(Number.NaN, 1000)).toBe(0);
      expect(getRemainingMs(1000, Number.POSITIVE_INFINITY)).toBe(0);
    });
  });

  describe('pause & resume', () => {
    it('preserves exact remaining time across a pause and resume gap', () => {
      const totalMs = minutesToMs(25);
      const startedAtMs = 1_700_000_000_000;
      const initialTargetEndMs = startedAtMs + totalMs;

      // Focus for 8m 15s, then pause.
      const pausedAtMs = startedAtMs + 8 * 60_000 + 15_000;
      const remainingAtPauseMs = getRemainingMs(initialTargetEndMs, pausedAtMs);
      expect(remainingAtPauseMs).toBe(16 * 60_000 + 45_000);

      // Stay paused for 10 minutes, then resume with a shifted targetEndMs.
      const resumedAtMs = pausedAtMs + minutesToMs(10);
      const resumedTargetEndMs = resumedAtMs + remainingAtPauseMs;

      expect(getRemainingMs(resumedTargetEndMs, resumedAtMs)).toBe(
        remainingAtPauseMs,
      );
      expect(getRemainingSeconds(resumedTargetEndMs, resumedAtMs)).toBe(
        16 * 60 + 45,
      );

      // Run 45s after resume -> 16m 00s remaining, 9m elapsed.
      const checkMs = resumedAtMs + 45_000;
      const remainingAfterCheckMs = getRemainingMs(resumedTargetEndMs, checkMs);
      expect(remainingAfterCheckMs).toBe(minutesToMs(16));
      expect(getElapsedMinutes(getElapsedMs(totalMs, remainingAfterCheckMs))).toBe(
        9,
      );
    });
  });

  describe('partial stop credit', () => {
    it('returns valid elapsed minutes for stopping at 11m of 25m', () => {
      const totalMs = minutesToMs(25);
      const startMs = 1_700_000_000_000;
      const targetEndMs = startMs + totalMs;
      const stoppedAtMs = startMs + minutesToMs(11);

      const remainingMs = getRemainingMs(targetEndMs, stoppedAtMs);
      const elapsedMs = getElapsedMs(totalMs, remainingMs);

      expect(elapsedMs).toBe(minutesToMs(11));
      expect(getElapsedMinutes(elapsedMs)).toBe(11);
      expect(getProgress(totalMs, remainingMs)).toBeCloseTo(11 / 25, 6);
    });

    it('rounds partial elapsed minutes to 1 decimal place', () => {
      expect(getElapsedMinutes(90_000)).toBe(1.5);
      expect(getElapsedMinutes(30_000)).toBe(0.5);
      expect(getElapsedMinutes(15_000)).toBe(0.3);
      expect(getElapsedMinutes(0)).toBe(0);
      expect(getElapsedMinutes(-10_000)).toBe(0);
      expect(getElapsedMinutes(Number.NaN)).toBe(0);
    });
  });

  describe('stopwatch upward counting', () => {
    it('counts elapsed seconds, minutes, and clock upward cleanly past 1 hour', () => {
      const startMs = 1_700_000_000_000;
      const samples = [
        { offsetMs: 0, clock: '00:00', minutes: 0 },
        { offsetMs: 45_000, clock: '00:45', minutes: 0.8 },
        { offsetMs: 12 * 60_000 + 5_000, clock: '12:05', minutes: 12.1 },
        { offsetMs: 3599_000, clock: '59:59', minutes: 60 },
        { offsetMs: 3600_000, clock: '01:00:00', minutes: 60 },
        { offsetMs: 3725_000, clock: '01:02:05', minutes: 62.1 },
      ];

      let prevMs = -1;
      for (const sample of samples) {
        const elapsedMs = Math.max(0, startMs + sample.offsetMs - startMs);
        expect(elapsedMs).toBeGreaterThan(prevMs);
        prevMs = elapsedMs;

        expect(formatClock(Math.floor(elapsedMs / 1000))).toBe(sample.clock);
        expect(getElapsedMinutes(elapsedMs)).toBe(sample.minutes);
      }
    });
  });

  describe('getElapsedMs & getProgress 0..1 clamping', () => {
    it('clamps elapsed ms between 0 and totalMs', () => {
      expect(getElapsedMs(1000, 1500)).toBe(0);
      expect(getElapsedMs(1000, -500)).toBe(1000);
      expect(getElapsedMs(0, 500)).toBe(0);
      expect(getElapsedMs(-100, 50)).toBe(0);
      expect(getElapsedMs(1000, Number.POSITIVE_INFINITY)).toBe(1000);
    });

    it('clamps progress strictly to [0, 1]', () => {
      expect(getProgress(1000, 1500)).toBe(0);
      expect(getProgress(1000, 1000)).toBe(0);
      expect(getProgress(1000, 500)).toBe(0.5);
      expect(getProgress(1000, 0)).toBe(1);
      expect(getProgress(1000, -500)).toBe(1);
      expect(getProgress(0, 0)).toBe(0);
      expect(getProgress(-1000, -500)).toBe(0);
      expect(getProgress(Number.NaN, 100)).toBe(0);
    });
  });

  describe('formatClock', () => {
    it('formats values under 1 hour as mm:ss', () => {
      expect(formatClock(0)).toBe('00:00');
      expect(formatClock(9)).toBe('00:09');
      expect(formatClock(65)).toBe('01:05');
      expect(formatClock(1500)).toBe('25:00');
      expect(formatClock(3599)).toBe('59:59');
    });

    it('formats values of 1 hour or more as hh:mm:ss', () => {
      expect(formatClock(3600)).toBe('01:00:00');
      expect(formatClock(3661)).toBe('01:01:01');
      expect(formatClock(36_000)).toBe('10:00:00');
    });

    it('floors fractional seconds and guards negative/non-finite inputs', () => {
      expect(formatClock(65.9)).toBe('01:05');
      expect(formatClock(-10)).toBe('00:00');
      expect(formatClock(Number.NaN)).toBe('00:00');
      expect(formatClock(Number.POSITIVE_INFINITY)).toBe('00:00');
    });
  });
});
