export type Tag = 'Study' | 'Deep Work' | 'Reading' | 'Mindful Break';

export type EnergyLevel = 'heavy' | 'cloudy' | 'clear';

export type ThemeMode = 'light' | 'dark';

export type DesktopLayoutMode = 'sanctuary' | 'bento';

export type SessionMode = 'timer' | 'starter' | 'stopwatch' | 'urge' | 'mvd';

export type BreathMode = 'calm' | 'stress';

export type CharmId =
  | 'bowler'
  | 'leaf'
  | 'teacup'
  | 'pup'
  | 'lantern'
  | 'feather'
  | 'sun'
  | 'pebble';

export interface CharmDefinition {
  id: CharmId;
  name: string;
  description: string;
  assetPath: string;
}

export interface CharmUnlock {
  id: CharmId;
  unlockedAt: string;
}

export interface SessionEntry {
  id: string;
  dateKey: string;
  startedAt: string;
  endedAt: string;
  mode: SessionMode;
  targetMinutes: number;
  elapsedMinutes: number;
  completed: boolean;
  partial: boolean;
  intention: string;
  note: string;
  nextStep: string;
  tag: Tag | null;
  energy: EnergyLevel | null;
  feltHardToStart: boolean;
  theme?: ThemeMode;
}

export type ThoughtStatus = 'parked' | 'kept' | 'released';

export interface ParkedThought {
  id: string;
  text: string;
  createdAt: string;
  dateKey: string;
  status: ThoughtStatus;
  triagedAt?: string;
  sessionId?: string;
}

export interface SoundLevels {
  rain: number;
  brown: number;
  wind: number;
  muted: boolean;
}

export interface AppSettings {
  theme: ThemeMode;
  reducedMotion: boolean;
  soundLevels: SoundLevels;
  defaultMinutes: number;
  breathMode: BreathMode;
  hapticsEnabled: boolean;
  keepAwakeEnabled: boolean;
  notificationsEnabled: boolean;
  returnGuardEnabled: boolean;
  trustReminderEnabled: boolean;
  dailyGoalMinutes?: number;
  desktopLayout?: DesktopLayoutMode;
}

export interface AppStateData {
  version: number;
  sessions: SessionEntry[];
  thoughts: ParkedThought[];
  charms: CharmUnlock[];
  settings: AppSettings;
  lastNextStep: string;
}

export interface MossWeekDay {
  dateKey: string;
  label: string;
  minutes: number;
  sessionsCount: number;
  showedUp: boolean;
  isToday: boolean;
}

export interface MossWeekSummary {
  weekStartKey: string;
  days: MossWeekDay[];
  activeDays: number;
  totalDays: 7;
  totalMinutes: number;
}
