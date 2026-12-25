import { describe, expect, it } from 'vitest';
import { BACKUP_VERSION, COPY, createInitialState } from '../constants';
import { exportBackupJson, parseAndValidateBackup } from '../storage/backup';
import type { AppStateData } from '../types';

function makePopulatedState(): AppStateData {
  const base = createInitialState();
  return {
    ...base,
    sessions: [
      {
        id: 'sess-1',
        dateKey: '2026-12-25',
        startedAt: '2026-12-25T09:00:00.000Z',
        endedAt: '2026-12-25T09:25:00.000Z',
        mode: 'timer',
        targetMinutes: 25,
        elapsedMinutes: 25,
        completed: true,
        partial: false,
        intention: 'Read chapter 4',
        note: 'Key idea clicked',
        nextStep: 'Outline summary',
        tag: 'Reading',
        energy: 'cloudy',
        feltHardToStart: true,
        theme: 'dark',
      },
    ],
    thoughts: [
      {
        id: 'th-1',
        text: 'Buy tea',
        createdAt: '2026-12-25T09:10:00.000Z',
        dateKey: '2026-12-25',
        status: 'kept',
        triagedAt: '2026-12-25T09:26:00.000Z',
        sessionId: 'sess-1',
      },
    ],
    charms: [
      { id: 'bowler', unlockedAt: '2026-12-25T09:25:00.000Z' },
      { id: 'pup', unlockedAt: '2026-12-25T09:25:00.000Z' },
    ],
    settings: {
      ...base.settings,
      theme: 'dark',
      defaultMinutes: 15,
      breathMode: 'stress',
      soundLevels: { rain: 0.6, brown: 0.1, wind: 0.3, muted: true },
    },
    lastNextStep: 'Outline summary',
  };
}

describe('backup', () => {
  it('round-trips a valid export back to identical AppStateData', () => {
    const original = makePopulatedState();
    const json = exportBackupJson(original);
    const result = parseAndValidateBackup(json);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual(original);
    }
  });

  it('deduplicates repeated charms while keeping the first unlock timestamp', () => {
    const state = makePopulatedState();
    const first = { id: 'bowler' as const, unlockedAt: '2026-12-20T08:00:00.000Z' };
    const dup = { id: 'bowler' as const, unlockedAt: '2026-12-25T09:25:00.000Z' };
    const other = { id: 'leaf' as const, unlockedAt: '2026-12-22T10:00:00.000Z' };
    state.charms = [first, dup, other, dup];

    const result = parseAndValidateBackup(exportBackupJson(state));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.charms).toEqual([first, other]);
    }
  });

  it('rejects empty or corrupt JSON with a plain friendly error', () => {
    for (const bad of ['', '   ', '{broken', 'null', '[]']) {
      const result = parseAndValidateBackup(bad);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect([COPY.backupInvalidJson, COPY.backupInvalidShape]).toContain(
          result.error,
        );
      }
    }
  });

  it('rejects missing or mismatched backup version safely', () => {
    const wrongVersion = JSON.stringify({
      ...makePopulatedState(),
      version: BACKUP_VERSION + 1,
    });
    const missingVersion = JSON.stringify({
      ...makePopulatedState(),
      version: undefined,
    });

    for (const raw of [wrongVersion, missingVersion]) {
      const result = parseAndValidateBackup(raw);
      expect(result).toEqual({ ok: false, error: COPY.backupWrongVersion });
    }
  });

  it('rejects invalid enums and malformed arrays or fields safely', () => {
    const base = makePopulatedState();

    const cases: unknown[] = [
      // Malformed top-level arrays
      { ...base, sessions: 'not-an-array' },
      { ...base, thoughts: {} },
      { ...base, charms: null },
      // Missing lastNextStep
      { ...base, lastNextStep: 123 },
      // Invalid session mode enum
      { ...base, sessions: [{ ...base.sessions[0], mode: 'sprint' }] },
      // Invalid session tag enum
      { ...base, sessions: [{ ...base.sessions[0], tag: 'Work' }] },
      // Invalid session energy enum
      { ...base, sessions: [{ ...base.sessions[0], energy: 'wired' }] },
      // Negative elapsedMinutes
      { ...base, sessions: [{ ...base.sessions[0], elapsedMinutes: -2 }] },
      // Bad dateKey format
      { ...base, sessions: [{ ...base.sessions[0], dateKey: '12/25/2026' }] },
      // Invalid thought status enum
      { ...base, thoughts: [{ ...base.thoughts[0], status: 'archived' }] },
      // Invalid charm id enum
      { ...base, charms: [{ id: 'crown', unlockedAt: '2026-12-25T09:25:00.000Z' }] },
      // Sound level out of [0, 1]
      {
        ...base,
        settings: {
          ...base.settings,
          soundLevels: { ...base.settings.soundLevels, rain: 1.5 },
        },
      },
      // Invalid breathMode enum
      {
        ...base,
        settings: { ...base.settings, breathMode: 'hyper' },
      },
      // Invalid theme enum
      {
        ...base,
        settings: { ...base.settings, theme: 'sepia' },
      },
      // Missing settings object
      { ...base, settings: null },
    ];

    for (const payload of cases) {
      const result = parseAndValidateBackup(JSON.stringify(payload));
      expect(result).toEqual({ ok: false, error: COPY.backupInvalidShape });
    }
  });
});
