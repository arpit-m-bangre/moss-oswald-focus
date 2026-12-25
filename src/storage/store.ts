import {
  MAX_KEPT_THOUGHTS,
  STORAGE_KEY,
  WEEKDAY_LABELS,
  createInitialState,
} from '../constants';
import type {
  AppSettings,
  AppStateData,
  CharmId,
  CharmUnlock,
  EnergyLevel,
  MossWeekDay,
  MossWeekSummary,
  ParkedThought,
  SessionEntry,
  SessionMode,
  SoundLevels,
  Tag,
  ThemeMode,
} from '../types';
import { getStorageAdapter, type StorageAdapter } from './adapter';
import { parseAndValidateBackup } from './backup';

export interface SaveSessionInput {
  id?: string;
  startedAt: string;
  endedAt: string;
  mode: SessionMode;
  targetMinutes: number;
  elapsedMinutes: number;
  completed: boolean;
  partial?: boolean;
  intention?: string;
  note?: string;
  nextStep?: string;
  tag?: Tag | null;
  energy?: EnergyLevel | null;
  feltHardToStart?: boolean;
  theme?: ThemeMode;
}

export interface SaveSessionResult {
  data: AppStateData;
  entry: SessionEntry;
  newCharms: CharmUnlock[];
}

export interface TriageThoughtResult {
  data: AppStateData;
  applied: boolean;
  reason?: 'max_kept_reached' | 'not_found';
}

export type SettingsPatch = Partial<Omit<AppSettings, 'soundLevels'>> & {
  soundLevels?: Partial<SoundLevels>;
};

let idCounter = 0;

function makeId(prefix: string, now: Date): string {
  idCounter += 1;
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${now.getTime().toString(36)}-${idCounter.toString(36)}-${rand}`;
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function roundMinutes(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * 10) / 10;
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function parseLocalDateKey(dateKey: string): Date {
  const parts = dateKey.split('-').map(Number);
  return new Date(parts[0] || 1970, (parts[1] || 1) - 1, parts[2] || 1);
}

/**
 * Returns local calendar date key in `YYYY-MM-DD` format.
 */
export function localDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * Returns Monday's local `YYYY-MM-DD` date key for the week containing `date`.
 */
export function getWeekStartKey(date: Date = new Date()): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const jsDay = copy.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  const offsetToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  copy.setDate(copy.getDate() + offsetToMonday);
  return localDateKey(copy);
}

export async function loadAppData(
  adapter: StorageAdapter = getStorageAdapter(),
): Promise<AppStateData> {
  try {
    const raw = await adapter.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    const result = parseAndValidateBackup(raw);
    return result.ok ? result.data : createInitialState();
  } catch {
    return createInitialState();
  }
}

export async function persistAppData(
  data: AppStateData,
  adapter: StorageAdapter = getStorageAdapter(),
): Promise<void> {
  try {
    await adapter.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage failures never break the calm focus session.
  }
}

/**
 * Computes any newly earned charms that are not yet unlocked.
 * Pure and idempotent — never removes already-unlocked charms.
 */
export function computeNewCharms(
  data: AppStateData,
  now: Date = new Date(),
): CharmUnlock[] {
  const unlockedIds = new Set<CharmId>(data.charms.map((c) => c.id));
  const unlockedAt = now.toISOString();
  const newlyEarned: CharmUnlock[] = [];

  const maybeUnlock = (id: CharmId, condition: boolean) => {
    if (condition && !unlockedIds.has(id)) {
      unlockedIds.add(id);
      newlyEarned.push({ id, unlockedAt });
    }
  };

  const sessionCount = data.sessions.length;
  const uniqueDays = new Set<string>();
  let notesCount = 0;
  let totalMinutes = 0;
  let hasHardStart = false;
  let hasNightOrDark = false;
  let hasGentleMode = false;

  for (const session of data.sessions) {
    if (session.elapsedMinutes > 0 || session.completed) {
      uniqueDays.add(session.dateKey);
    }
    if (session.note.trim().length > 0) {
      notesCount += 1;
    }
    totalMinutes += session.elapsedMinutes;
    if (session.feltHardToStart) {
      hasHardStart = true;
    }
    if (session.theme === 'dark') {
      hasNightOrDark = true;
    } else {
      const endedDate = new Date(session.endedAt);
      if (!Number.isNaN(endedDate.getTime())) {
        const hour = endedDate.getHours();
        if (hour >= 18 || hour < 5) {
          hasNightOrDark = true;
        }
      }
    }
    if (
      session.mode === 'starter' ||
      session.mode === 'urge' ||
      session.mode === 'mvd'
    ) {
      hasGentleMode = true;
    }
  }

  maybeUnlock('bowler', sessionCount >= 1);
  maybeUnlock('leaf', uniqueDays.size >= 3);
  maybeUnlock('teacup', notesCount >= 3);
  maybeUnlock('pup', hasHardStart);
  maybeUnlock('lantern', hasNightOrDark);
  maybeUnlock('feather', hasGentleMode);
  maybeUnlock('sun', roundMinutes(totalMinutes) >= 100);
  maybeUnlock('pebble', uniqueDays.size >= 7);

  return newlyEarned;
}

/**
 * Saves a session entry immutably. Supports partial credit, updates
 * `lastNextStep` only when the trimmed nextStep is non-empty, and
 * unlocks any newly earned charms.
 */
export function saveSession(
  data: AppStateData,
  input: SaveSessionInput,
  now: Date = new Date(),
): SaveSessionResult {
  const endedDate = new Date(input.endedAt);
  const validEndedDate = Number.isNaN(endedDate.getTime()) ? now : endedDate;
  const elapsedMinutes = roundMinutes(input.elapsedMinutes);
  const targetMinutes = roundMinutes(input.targetMinutes);
  const trimmedNextStep = (input.nextStep ?? '').trim();
  const isPartial =
    input.partial !== undefined
      ? input.partial
      : !input.completed && elapsedMinutes > 0;

  const entry: SessionEntry = {
    id: input.id ?? makeId('sess', now),
    dateKey: localDateKey(validEndedDate),
    startedAt: input.startedAt,
    endedAt: input.endedAt,
    mode: input.mode,
    targetMinutes,
    elapsedMinutes,
    completed: input.completed,
    partial: isPartial,
    intention: (input.intention ?? '').trim(),
    note: (input.note ?? '').trim(),
    nextStep: trimmedNextStep,
    tag: input.tag ?? null,
    energy: input.energy ?? null,
    feltHardToStart: Boolean(input.feltHardToStart),
    theme: input.theme ?? data.settings.theme,
  };

  const withSession: AppStateData = {
    ...data,
    sessions: [entry, ...data.sessions],
    lastNextStep: trimmedNextStep.length > 0 ? trimmedNextStep : data.lastNextStep,
  };

  const newCharms = computeNewCharms(withSession, now);

  const nextData: AppStateData =
    newCharms.length > 0
      ? {
          ...withSession,
          charms: [...data.charms, ...newCharms],
        }
      : withSession;

  return {
    data: nextData,
    entry,
    newCharms,
  };
}

/**
 * Calm Mon–Sun summary showing days you showed up.
 * Never resets to zero or marks missed days as broken.
 */
export function computeMossWeek(
  data: AppStateData,
  referenceDate: Date = new Date(),
): MossWeekSummary {
  const todayKey = localDateKey(referenceDate);
  const weekStartKey = getWeekStartKey(referenceDate);
  const startDate = parseLocalDateKey(weekStartKey);

  const totalsByDay = new Map<string, { minutes: number; count: number }>();
  for (const session of data.sessions) {
    const current = totalsByDay.get(session.dateKey) ?? { minutes: 0, count: 0 };
    totalsByDay.set(session.dateKey, {
      minutes: current.minutes + session.elapsedMinutes,
      count: current.count + 1,
    });
  }

  const days: MossWeekDay[] = [];
  let activeDays = 0;
  let totalMinutes = 0;

  for (let i = 0; i < 7; i += 1) {
    const dayDate = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + i,
    );
    const key = localDateKey(dayDate);
    const stats = totalsByDay.get(key);
    const minutes = roundMinutes(stats?.minutes ?? 0);
    const sessionsCount = stats?.count ?? 0;
    const showedUp = minutes > 0;

    if (showedUp) {
      activeDays += 1;
    }
    totalMinutes += minutes;

    days.push({
      dateKey: key,
      label: WEEKDAY_LABELS[i],
      minutes,
      sessionsCount,
      showedUp,
      isToday: key === todayKey,
    });
  }

  return {
    weekStartKey,
    days,
    activeDays,
    totalDays: 7,
    totalMinutes: roundMinutes(totalMinutes),
  };
}

export function getTodayMinutes(
  data: AppStateData,
  dateKey: string = localDateKey(),
): number {
  let total = 0;
  for (const session of data.sessions) {
    if (session.dateKey === dateKey) {
      total += session.elapsedMinutes;
    }
  }
  return roundMinutes(total);
}

/**
 * Returns sessions where the user marked "This felt hard to start".
 */
export function getEffortVault(data: AppStateData): SessionEntry[] {
  return data.sessions.filter((session) => session.feltHardToStart);
}

export function addParkedThought(
  data: AppStateData,
  text: string,
  now: Date = new Date(),
  sessionId?: string,
): AppStateData {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return data;
  }

  const thought: ParkedThought = {
    id: makeId('th', now),
    text: trimmed,
    createdAt: now.toISOString(),
    dateKey: localDateKey(now),
    status: 'parked',
  };

  if (sessionId !== undefined) {
    thought.sessionId = sessionId;
  }

  return {
    ...data,
    thoughts: [thought, ...data.thoughts],
  };
}

export function getKeptThoughtsCount(
  data: AppStateData,
  dateKey: string = localDateKey(),
): number {
  let count = 0;
  for (const thought of data.thoughts) {
    if (thought.status === 'kept' && thought.dateKey === dateKey) {
      count += 1;
    }
  }
  return count;
}

/**
 * Triage a parked thought after focus:
 * - `'keep'` enforces at most MAX_KEPT_THOUGHTS (3) kept thoughts for that day.
 * - `'letGo'` safely removes the thought from the list.
 */
export function triageThought(
  data: AppStateData,
  thoughtId: string,
  action: 'keep' | 'letGo',
  now: Date = new Date(),
): TriageThoughtResult {
  const index = data.thoughts.findIndex((t) => t.id === thoughtId);
  if (index === -1) {
    return { data, applied: false, reason: 'not_found' };
  }

  const target = data.thoughts[index];

  if (action === 'letGo') {
    const nextThoughts = data.thoughts.filter((t) => t.id !== thoughtId);
    return {
      data: {
        ...data,
        thoughts: nextThoughts,
      },
      applied: true,
    };
  }

  // Already kept — idempotent no-op.
  if (target.status === 'kept') {
    return { data, applied: true };
  }

  const dayKey = localDateKey(now);
  const keptToday = data.thoughts.filter(
    (t) => t.status === 'kept' && t.dateKey === dayKey,
  ).length;

  if (keptToday >= MAX_KEPT_THOUGHTS) {
    return { data, applied: false, reason: 'max_kept_reached' };
  }

  const updated: ParkedThought = {
    ...target,
    dateKey: dayKey,
    status: 'kept',
    triagedAt: now.toISOString(),
  };

  const nextThoughts = data.thoughts.map((t, i) => (i === index ? updated : t));
  return {
    data: {
      ...data,
      thoughts: nextThoughts,
    },
    applied: true,
  };
}

/**
 * Marks a thought as `'released'` (for calm fade-out before removal).
 */
export function promoteThoughtToReleased(
  data: AppStateData,
  thoughtId: string,
  now: Date = new Date(),
): AppStateData {
  const index = data.thoughts.findIndex((t) => t.id === thoughtId);
  if (index === -1) {
    return data;
  }

  const target = data.thoughts[index];
  if (target.status === 'released') {
    return data;
  }

  const updated: ParkedThought = {
    ...target,
    status: 'released',
    triagedAt: now.toISOString(),
  };

  return {
    ...data,
    thoughts: data.thoughts.map((t, i) => (i === index ? updated : t)),
  };
}

export function updateSettings(
  data: AppStateData,
  patch: SettingsPatch,
): AppStateData {
  const {
    soundLevels: soundPatch,
    defaultMinutes,
    dailyGoalMinutes,
    ...rest
  } = patch;

  const nextSoundLevels: SoundLevels = soundPatch
    ? {
        rain:
          soundPatch.rain !== undefined
            ? clampUnit(soundPatch.rain)
            : data.settings.soundLevels.rain,
        brown:
          soundPatch.brown !== undefined
            ? clampUnit(soundPatch.brown)
            : data.settings.soundLevels.brown,
        wind:
          soundPatch.wind !== undefined
            ? clampUnit(soundPatch.wind)
            : data.settings.soundLevels.wind,
        muted:
          soundPatch.muted !== undefined
            ? soundPatch.muted
            : data.settings.soundLevels.muted,
      }
    : data.settings.soundLevels;

  const nextDefaultMinutes =
    defaultMinutes !== undefined &&
    Number.isFinite(defaultMinutes) &&
    defaultMinutes > 0
      ? defaultMinutes
      : data.settings.defaultMinutes;

  const nextDailyGoalMinutes =
    dailyGoalMinutes !== undefined &&
    Number.isFinite(dailyGoalMinutes) &&
    dailyGoalMinutes > 0
      ? dailyGoalMinutes
      : data.settings.dailyGoalMinutes;

  const nextSettings: AppSettings = {
    ...data.settings,
    ...rest,
    defaultMinutes: nextDefaultMinutes,
    soundLevels: nextSoundLevels,
  };

  if (nextDailyGoalMinutes !== undefined) {
    nextSettings.dailyGoalMinutes = nextDailyGoalMinutes;
  }

  return {
    ...data,
    settings: nextSettings,
  };
}
