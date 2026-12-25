import {
  BACKUP_VERSION,
  BREATH_MODE_IDS,
  CHARM_IDS,
  COPY,
  DESKTOP_LAYOUT_MODES,
  ENERGY_LEVELS,
  SESSION_MODES,
  TAGS,
  THOUGHT_STATUSES,
} from '../constants';
import type {
  AppSettings,
  AppStateData,
  BreathMode,
  CharmId,
  CharmUnlock,
  DesktopLayoutMode,
  EnergyLevel,
  ParkedThought,
  SessionEntry,
  SessionMode,
  SoundLevels,
  Tag,
  ThemeMode,
  ThoughtStatus,
} from '../types';

export type BackupParseResult =
  | { ok: true; data: AppStateData }
  | { ok: false; error: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isUnitInterval(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1
  );
}

function isInList<T extends string>(
  value: unknown,
  allowed: readonly T[],
): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

function isDateKey(value: unknown): value is string {
  return isString(value) && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function parseSessionEntry(raw: unknown): SessionEntry | null {
  if (!isPlainObject(raw)) return null;

  const {
    id,
    dateKey,
    startedAt,
    endedAt,
    mode,
    targetMinutes,
    elapsedMinutes,
    completed,
    partial,
    intention,
    note,
    nextStep,
    tag,
    energy,
    feltHardToStart,
    theme,
  } = raw;

  if (!isString(id) || id.trim().length === 0) return null;
  if (!isDateKey(dateKey)) return null;
  if (!isString(startedAt) || !isString(endedAt)) return null;
  if (!isInList<SessionMode>(mode, SESSION_MODES)) return null;
  if (!isFiniteNonNegative(targetMinutes)) return null;
  if (!isFiniteNonNegative(elapsedMinutes)) return null;
  if (typeof completed !== 'boolean' || typeof partial !== 'boolean') return null;
  if (!isString(intention) || !isString(note) || !isString(nextStep)) return null;
  if (tag !== null && !isInList<Tag>(tag, TAGS)) return null;
  if (energy !== null && !isInList<EnergyLevel>(energy, ENERGY_LEVELS)) return null;
  if (typeof feltHardToStart !== 'boolean') return null;
  if (theme !== undefined && theme !== 'light' && theme !== 'dark') return null;

  const entry: SessionEntry = {
    id,
    dateKey,
    startedAt,
    endedAt,
    mode,
    targetMinutes,
    elapsedMinutes,
    completed,
    partial,
    intention,
    note,
    nextStep,
    tag,
    energy,
    feltHardToStart,
  };

  if (theme !== undefined) {
    entry.theme = theme;
  }

  return entry;
}

function parseParkedThought(raw: unknown): ParkedThought | null {
  if (!isPlainObject(raw)) return null;

  const { id, text, createdAt, dateKey, status, triagedAt, sessionId } = raw;

  if (!isString(id) || id.trim().length === 0) return null;
  if (!isString(text)) return null;
  if (!isString(createdAt)) return null;
  if (!isDateKey(dateKey)) return null;
  if (!isInList<ThoughtStatus>(status, THOUGHT_STATUSES)) return null;
  if (triagedAt !== undefined && !isString(triagedAt)) return null;
  if (sessionId !== undefined && !isString(sessionId)) return null;

  const thought: ParkedThought = {
    id,
    text,
    createdAt,
    dateKey,
    status,
  };

  if (triagedAt !== undefined) thought.triagedAt = triagedAt;
  if (sessionId !== undefined) thought.sessionId = sessionId;

  return thought;
}

function parseCharmUnlock(raw: unknown): CharmUnlock | null {
  if (!isPlainObject(raw)) return null;

  const { id, unlockedAt } = raw;
  if (!isInList<CharmId>(id, CHARM_IDS)) return null;
  if (!isString(unlockedAt) || unlockedAt.trim().length === 0) return null;

  return { id, unlockedAt };
}

function parseSoundLevels(raw: unknown): SoundLevels | null {
  if (!isPlainObject(raw)) return null;

  const { rain, brown, wind, muted } = raw;
  if (!isUnitInterval(rain) || !isUnitInterval(brown) || !isUnitInterval(wind)) {
    return null;
  }
  if (typeof muted !== 'boolean') return null;

  return { rain, brown, wind, muted };
}

function parseSettings(raw: unknown): AppSettings | null {
  if (!isPlainObject(raw)) return null;

  const {
    theme,
    reducedMotion,
    soundLevels,
    defaultMinutes,
    breathMode,
    hapticsEnabled,
    keepAwakeEnabled,
    notificationsEnabled,
    returnGuardEnabled,
    trustReminderEnabled,
    dailyGoalMinutes,
    desktopLayout,
  } = raw;

  if (theme !== 'light' && theme !== 'dark') return null;
  if (typeof reducedMotion !== 'boolean') return null;

  const parsedSounds = parseSoundLevels(soundLevels);
  if (!parsedSounds) return null;

  if (
    typeof defaultMinutes !== 'number' ||
    !Number.isFinite(defaultMinutes) ||
    defaultMinutes <= 0
  ) {
    return null;
  }

  if (
    dailyGoalMinutes !== undefined &&
    (typeof dailyGoalMinutes !== 'number' ||
      !Number.isFinite(dailyGoalMinutes) ||
      dailyGoalMinutes <= 0)
  ) {
    return null;
  }

  if (
    desktopLayout !== undefined &&
    !isInList<DesktopLayoutMode>(desktopLayout, DESKTOP_LAYOUT_MODES)
  ) {
    return null;
  }

  if (!isInList<BreathMode>(breathMode, BREATH_MODE_IDS)) return null;
  if (typeof hapticsEnabled !== 'boolean') return null;
  if (typeof keepAwakeEnabled !== 'boolean') return null;
  if (typeof notificationsEnabled !== 'boolean') return null;
  if (typeof returnGuardEnabled !== 'boolean') return null;
  if (typeof trustReminderEnabled !== 'boolean') return null;

  const parsedSettings: AppSettings = {
    theme: theme as ThemeMode,
    reducedMotion,
    soundLevels: parsedSounds,
    defaultMinutes,
    breathMode,
    hapticsEnabled,
    keepAwakeEnabled,
    notificationsEnabled,
    returnGuardEnabled,
    trustReminderEnabled,
  };

  if (dailyGoalMinutes !== undefined) {
    parsedSettings.dailyGoalMinutes = dailyGoalMinutes;
  }

  if (desktopLayout !== undefined) {
    parsedSettings.desktopLayout = desktopLayout;
  }

  return parsedSettings;
}

export function exportBackupJson(data: AppStateData): string {
  return JSON.stringify(data, null, 2);
}

export function parseAndValidateBackup(raw: string): BackupParseResult {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return { ok: false, error: COPY.backupInvalidJson };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: COPY.backupInvalidJson };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: COPY.backupInvalidShape };
  }

  if (parsed.version !== BACKUP_VERSION) {
    return { ok: false, error: COPY.backupWrongVersion };
  }

  if (
    !Array.isArray(parsed.sessions) ||
    !Array.isArray(parsed.thoughts) ||
    !Array.isArray(parsed.charms)
  ) {
    return { ok: false, error: COPY.backupInvalidShape };
  }

  const sessions: SessionEntry[] = [];
  for (const item of parsed.sessions) {
    const entry = parseSessionEntry(item);
    if (!entry) {
      return { ok: false, error: COPY.backupInvalidShape };
    }
    sessions.push(entry);
  }

  const thoughts: ParkedThought[] = [];
  for (const item of parsed.thoughts) {
    const thought = parseParkedThought(item);
    if (!thought) {
      return { ok: false, error: COPY.backupInvalidShape };
    }
    thoughts.push(thought);
  }

  const seenCharms = new Set<CharmId>();
  const charms: CharmUnlock[] = [];
  for (const item of parsed.charms) {
    const charm = parseCharmUnlock(item);
    if (!charm) {
      return { ok: false, error: COPY.backupInvalidShape };
    }
    if (!seenCharms.has(charm.id)) {
      seenCharms.add(charm.id);
      charms.push(charm);
    }
  }

  const settings = parseSettings(parsed.settings);
  if (!settings) {
    return { ok: false, error: COPY.backupInvalidShape };
  }

  if (!isString(parsed.lastNextStep)) {
    return { ok: false, error: COPY.backupInvalidShape };
  }

  return {
    ok: true,
    data: {
      version: BACKUP_VERSION,
      sessions,
      thoughts,
      charms,
      settings,
      lastNextStep: parsed.lastNextStep,
    },
  };
}
