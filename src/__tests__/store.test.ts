import { describe, expect, it } from 'vitest';
import { MAX_KEPT_THOUGHTS, STORAGE_KEY, createInitialState } from '../constants';
import { createMemoryStorageAdapter } from '../storage/adapter';
import {
  addParkedThought,
  computeMossWeek,
  computeNewCharms,
  getEffortVault,
  getKeptThoughtsCount,
  getTodayMinutes,
  getWeekStartKey,
  loadAppData,
  localDateKey,
  persistAppData,
  promoteThoughtToReleased,
  saveSession,
  triageThought,
  updateSettings,
} from '../storage/store';
import type { AppStateData, SessionEntry } from '../types';

function makeLocalDate(
  year: number,
  month: number,
  day: number,
  hour = 10,
  minute = 0,
): Date {
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

function makeSessionInput(
  date: Date,
  overrides: Partial<Parameters<typeof saveSession>[1]> = {},
): Parameters<typeof saveSession>[1] {
  const startedAt = new Date(date.getTime() - 25 * 60_000).toISOString();
  return {
    startedAt,
    endedAt: date.toISOString(),
    mode: 'timer',
    targetMinutes: 25,
    elapsedMinutes: 25,
    completed: true,
    ...overrides,
  };
}

describe('store', () => {
  describe('computeMossWeek', () => {
    it('counts calm days accurately with missed days and no zero-reset penalty', () => {
      let state = createInitialState();

      // Mon Dec 21, 2026: 15 min
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 21), {
          targetMinutes: 15,
          elapsedMinutes: 15,
        }),
      ).data;
      // Tue & Wed missed intentionally
      // Thu Dec 24, 2026: two sessions totaling 30 min (12.5 + 17.5)
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 24, 9), {
          targetMinutes: 25,
          elapsedMinutes: 12.5,
          completed: false,
        }),
      ).data;
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 24, 14), {
          targetMinutes: 20,
          elapsedMinutes: 17.5,
        }),
      ).data;
      // Sat Dec 26, 2026: 5 min
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 26), {
          targetMinutes: 5,
          elapsedMinutes: 5,
        }),
      ).data;

      // Check on Sunday Dec 27, 2026 — missed Fri & Sun must not reset Mon/Thu/Sat.
      const summary = computeMossWeek(state, makeLocalDate(2026, 12, 27));
      expect(summary.weekStartKey).toBe('2026-12-21');
      expect(summary.totalDays).toBe(7);
      expect(summary.activeDays).toBe(3);
      expect(summary.totalMinutes).toBe(50);

      expect(summary.days.map((d) => d.label)).toEqual([
        'Mon',
        'Tue',
        'Wed',
        'Thu',
        'Fri',
        'Sat',
        'Sun',
      ]);
      expect(summary.days.map((d) => d.showedUp)).toEqual([
        true,
        false,
        false,
        true,
        false,
        true,
        false,
      ]);
      expect(summary.days[3].sessionsCount).toBe(2);
      expect(summary.days[3].minutes).toBe(30);
      expect(summary.days[6].isToday).toBe(true);
    });

    it('separates weeks cleanly across week, month, and year boundaries', () => {
      let state = createInitialState();

      // Sunday Dec 27, 2026 (belongs to week starting 2026-12-21)
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 27), { elapsedMinutes: 20 }),
      ).data;
      // Monday Dec 28, 2026 (belongs to week starting 2026-12-28)
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 28), { elapsedMinutes: 10 }),
      ).data;
      // Friday Jan 1, 2027 (same week starting 2026-12-28)
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2027, 1, 1), { elapsedMinutes: 15 }),
      ).data;
      // Sunday Jan 3, 2027 (same week starting 2026-12-28)
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2027, 1, 3), { elapsedMinutes: 5 }),
      ).data;

      expect(getWeekStartKey(makeLocalDate(2026, 12, 27))).toBe('2026-12-21');
      expect(getWeekStartKey(makeLocalDate(2026, 12, 28))).toBe('2026-12-28');
      expect(getWeekStartKey(makeLocalDate(2027, 1, 1))).toBe('2026-12-28');
      expect(getWeekStartKey(makeLocalDate(2027, 1, 3))).toBe('2026-12-28');

      const prevWeek = computeMossWeek(state, makeLocalDate(2026, 12, 27));
      expect(prevWeek.activeDays).toBe(1);
      expect(prevWeek.totalMinutes).toBe(20);

      const boundaryWeek = computeMossWeek(state, makeLocalDate(2027, 1, 2));
      expect(boundaryWeek.weekStartKey).toBe('2026-12-28');
      expect(boundaryWeek.activeDays).toBe(3);
      expect(boundaryWeek.totalMinutes).toBe(30);
      expect(boundaryWeek.days[0].dateKey).toBe('2026-12-28');
      expect(boundaryWeek.days[4].dateKey).toBe('2027-01-01');
      expect(boundaryWeek.days[6].dateKey).toBe('2027-01-03');
    });

    it('computes today minutes for the requested dateKey', () => {
      let state = createInitialState();
      const day = makeLocalDate(2026, 12, 25);
      state = saveSession(state, makeSessionInput(day, { elapsedMinutes: 11.2 })).data;
      state = saveSession(state, makeSessionInput(day, { elapsedMinutes: 3.8 })).data;
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 24), { elapsedMinutes: 45 }),
      ).data;

      expect(getTodayMinutes(state, localDateKey(day))).toBe(15);
    });
  });

  describe('triageThought', () => {
    it('enforces max 3 kept thoughts per day and lets go safely', () => {
      const today = makeLocalDate(2026, 12, 25, 11);
      const tomorrow = makeLocalDate(2026, 12, 26, 9);
      let state = createInitialState();

      for (const label of ['One', 'Two', 'Three', 'Four']) {
        state = addParkedThought(state, label, today);
      }
      // Blank thoughts are ignored.
      state = addParkedThought(state, '   ', today);
      expect(state.thoughts).toHaveLength(4);

      const [t4, t3, t2, t1] = state.thoughts;

      // Keep 1, 2, 3 -> allowed.
      const r1 = triageThought(state, t1.id, 'keep', today);
      expect(r1.applied).toBe(true);
      const r2 = triageThought(r1.data, t2.id, 'keep', today);
      expect(r2.applied).toBe(true);
      const r3 = triageThought(r2.data, t3.id, 'keep', today);
      expect(r3.applied).toBe(true);
      state = r3.data;
      expect(getKeptThoughtsCount(state, localDateKey(today))).toBe(MAX_KEPT_THOUGHTS);

      // Re-keeping an already kept thought is an idempotent no-op.
      const rDup = triageThought(state, t1.id, 'keep', today);
      expect(rDup.applied).toBe(true);

      // 4th kept thought today is rejected cleanly.
      const r4 = triageThought(state, t4.id, 'keep', today);
      expect(r4.applied).toBe(false);
      expect(r4.reason).toBe('max_kept_reached');
      expect(getKeptThoughtsCount(r4.data, localDateKey(today))).toBe(3);

      // Keeping t4 on the next day is allowed (daily cap is per day).
      const rTomorrow = triageThought(state, t4.id, 'keep', tomorrow);
      expect(rTomorrow.applied).toBe(true);
      expect(getKeptThoughtsCount(rTomorrow.data, localDateKey(tomorrow))).toBe(1);

      // Let go removes t1 safely and opens a slot for t4 today.
      const rLetGo = triageThought(state, t1.id, 'letGo', today);
      expect(rLetGo.applied).toBe(true);
      expect(rLetGo.data.thoughts.some((t) => t.id === t1.id)).toBe(false);
      expect(getKeptThoughtsCount(rLetGo.data, localDateKey(today))).toBe(2);

      const r4AfterLetGo = triageThought(rLetGo.data, t4.id, 'keep', today);
      expect(r4AfterLetGo.applied).toBe(true);
      expect(getKeptThoughtsCount(r4AfterLetGo.data, localDateKey(today))).toBe(3);

      // Missing ID returns not_found without mutating state.
      const rMissing = triageThought(state, 'missing-id', 'letGo', today);
      expect(rMissing.applied).toBe(false);
      expect(rMissing.reason).toBe('not_found');
    });

    it('promotes a thought to released without duplicating triaged state', () => {
      const today = makeLocalDate(2026, 12, 25, 11);
      let state = addParkedThought(createInitialState(), 'Check email', today);
      const id = state.thoughts[0].id;

      state = promoteThoughtToReleased(state, id, today);
      expect(state.thoughts[0].status).toBe('released');
      expect(state.thoughts[0].triagedAt).toBe(today.toISOString());

      // Second call is a no-op returning the same reference.
      const again = promoteThoughtToReleased(state, id, tomorrowDate(today));
      expect(again).toBe(state);
    });
  });

  describe('computeNewCharms', () => {
    it('unlocks each charm once and never removes already-unlocked charms', () => {
      let state = createInitialState();

      // Day 1: starter + hard start + dark mode + note (bowler, pup, lantern, feather)
      const d1 = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 1, 10), {
          mode: 'starter',
          targetMinutes: 2,
          elapsedMinutes: 2,
          note: 'Started anyway',
          feltHardToStart: true,
          theme: 'dark',
        }),
        makeLocalDate(2026, 12, 1, 10),
      );
      state = d1.data;
      expect(d1.newCharms.map((c) => c.id).sort()).toEqual([
        'bowler',
        'feather',
        'lantern',
        'pup',
      ]);

      // Re-running computeNewCharms returns nothing new.
      expect(computeNewCharms(state, makeLocalDate(2026, 12, 1, 11))).toEqual([]);

      // Days 2 & 3 with notes -> leaf (3 days) and teacup (3 notes)
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 2, 10), {
          elapsedMinutes: 25,
          note: 'Note 2',
        }),
      ).data;
      const d3 = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 3, 10), {
          elapsedMinutes: 25,
          note: 'Note 3',
        }),
      );
      state = d3.data;
      expect(d3.newCharms.map((c) => c.id).sort()).toEqual(['leaf', 'teacup']);

      // Days 4..7 -> sun (>=100 min) and pebble (7 unique days)
      for (const day of [4, 5, 6]) {
        state = saveSession(
          state,
          makeSessionInput(makeLocalDate(2026, 12, day, 10), {
            elapsedMinutes: 20,
          }),
        ).data;
      }
      expect(state.charms.some((c) => c.id === 'sun')).toBe(true);

      const d7 = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 7, 10), {
          elapsedMinutes: 10,
        }),
      );
      state = d7.data;
      expect(d7.newCharms.map((c) => c.id)).toEqual(['pebble']);

      // Even if sessions are cleared, existing charms remain unlocked.
      const emptied: AppStateData = { ...state, sessions: [] };
      expect(computeNewCharms(emptied)).toEqual([]);
      expect(emptied.charms).toHaveLength(8);
    });

    it('unlocks lantern for evening/early-morning sessions even in light mode', () => {
      const state = createInitialState();
      const nightSession = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 25, 21), {
          theme: 'light',
        }),
      );
      expect(nightSession.newCharms.map((c) => c.id)).toContain('lantern');
    });
  });

  describe('getEffortVault', () => {
    it('returns only sessions marked feltHardToStart', () => {
      let state = createInitialState();
      const hard1 = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 20), {
          intention: 'Hard essay',
          feltHardToStart: true,
        }),
      );
      state = hard1.data;

      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 21), {
          intention: 'Easy reading',
          feltHardToStart: false,
        }),
      ).data;

      const hard2 = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 22), {
          intention: 'Hard taxes',
          feltHardToStart: true,
        }),
      );
      state = hard2.data;

      const vault = getEffortVault(state);
      expect(vault).toHaveLength(2);
      expect(vault.map((s: SessionEntry) => s.id)).toEqual([
        hard2.entry.id,
        hard1.entry.id,
      ]);
      expect(vault.every((s) => s.feltHardToStart)).toBe(true);
    });
  });

  describe('saveSession lastNextStep', () => {
    it('updates lastNextStep only when trimmed nextStep is non-empty', () => {
      let state = createInitialState();
      expect(state.lastNextStep).toBe('');

      // Empty nextStep keeps it empty.
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 24), { nextStep: '   ' }),
      ).data;
      expect(state.lastNextStep).toBe('');

      // Non-empty nextStep saves trimmed value.
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 25), {
          nextStep: '  Open chapter 3  ',
        }),
      ).data;
      expect(state.lastNextStep).toBe('Open chapter 3');

      // Subsequent empty/omitted nextStep preserves previous value.
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 26), { nextStep: '' }),
      ).data;
      expect(state.lastNextStep).toBe('Open chapter 3');

      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 27)),
      ).data;
      expect(state.lastNextStep).toBe('Open chapter 3');
    });

    it('marks stopped-early session with elapsedMinutes > 0 as partial by default', () => {
      const result = saveSession(
        createInitialState(),
        makeSessionInput(makeLocalDate(2026, 12, 25), {
          targetMinutes: 25,
          elapsedMinutes: 11,
          completed: false,
        }),
      );
      expect(result.entry.partial).toBe(true);
      expect(result.entry.elapsedMinutes).toBe(11);
    });
  });

  describe('loadAppData & persistAppData', () => {
    it('round-trips full AppStateData via createMemoryStorageAdapter', async () => {
      const adapter = createMemoryStorageAdapter();
      let state = createInitialState();
      state = saveSession(
        state,
        makeSessionInput(makeLocalDate(2026, 12, 25), {
          intention: 'Finish draft',
          note: 'Wrote intro',
          nextStep: 'Edit section 2',
          tag: 'Deep Work',
          energy: 'clear',
          feltHardToStart: true,
        }),
      ).data;
      state = addParkedThought(state, 'Reply to Sam', makeLocalDate(2026, 12, 25));
      state = updateSettings(state, {
        theme: 'dark',
        defaultMinutes: 45,
        soundLevels: { rain: 1.5, wind: -0.2 },
      });

      expect(state.settings.soundLevels.rain).toBe(1);
      expect(state.settings.soundLevels.wind).toBe(0);

      await persistAppData(state, adapter);
      const loaded = await loadAppData(adapter);
      expect(loaded).toEqual(state);
    });

    it('falls back safely to fresh initial state on empty or corrupt JSON', async () => {
      const emptyAdapter = createMemoryStorageAdapter();
      expect(await loadAppData(emptyAdapter)).toEqual(createInitialState());

      const corruptAdapter = createMemoryStorageAdapter({
        [STORAGE_KEY]: '{not valid json!!!',
      });
      expect(await loadAppData(corruptAdapter)).toEqual(createInitialState());

      const wrongVersionAdapter = createMemoryStorageAdapter({
        [STORAGE_KEY]: JSON.stringify({ ...createInitialState(), version: 99 }),
      });
      expect(await loadAppData(wrongVersionAdapter)).toEqual(createInitialState());
    });
  });
});

function tomorrowDate(date: Date): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + 1);
  return next;
}
