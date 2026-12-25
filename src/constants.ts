import type {
  AppSettings,
  AppStateData,
  BreathMode,
  CharmDefinition,
  CharmId,
  DesktopLayoutMode,
  EnergyLevel,
  SessionMode,
  SoundLevels,
  Tag,
  ThoughtStatus,
} from './types';

export const APP_NAME = 'Oswald · Focus';
export const APP_TAGLINE = 'Clear the fog, one small step at a time.';

export const STORAGE_KEY = 'oswald_focus_state_v1';
export const BACKUP_VERSION = 1;
export const MAX_KEPT_THOUGHTS = 3;

export const TIMER_PRESETS = [5, 15, 25, 45, 60] as const;
export const DAILY_GOAL_OPTIONS = [15, 30, 45, 60] as const;
export const DEFAULT_DAILY_GOAL_MINUTES = 45;
export const STARTER_MINUTES = 2;
export const MVD_MINUTES = 3;
export const URGE_WAIT_SECONDS = 90;
export const ARRIVE_BREATH_SECONDS = 30;

export const TAGS: readonly Tag[] = [
  'Study',
  'Deep Work',
  'Reading',
  'Mindful Break',
];

export const ENERGY_LEVELS: readonly EnergyLevel[] = [
  'heavy',
  'cloudy',
  'clear',
];

export const SESSION_MODES: readonly SessionMode[] = [
  'timer',
  'starter',
  'stopwatch',
  'urge',
  'mvd',
];

export const BREATH_MODE_IDS: readonly BreathMode[] = ['calm', 'stress'];

export const DESKTOP_LAYOUT_MODES: readonly DesktopLayoutMode[] = [
  'sanctuary',
  'bento',
];

export const THOUGHT_STATUSES: readonly ThoughtStatus[] = [
  'parked',
  'kept',
  'released',
];

export const ENERGY_MINUTES: Record<EnergyLevel, number> = {
  heavy: 5,
  cloudy: 15,
  clear: 25,
};

export interface EnergyOption {
  id: EnergyLevel;
  label: string;
  minutes: number;
  hint: string;
}

export const ENERGY_OPTIONS: readonly EnergyOption[] = [
  {
    id: 'heavy',
    label: 'Very foggy',
    minutes: ENERGY_MINUTES.heavy,
    hint: '5 min + breath',
  },
  {
    id: 'cloudy',
    label: 'A little foggy',
    minutes: ENERGY_MINUTES.cloudy,
    hint: '15 min + soft sound',
  },
  {
    id: 'clear',
    label: 'Clear',
    minutes: ENERGY_MINUTES.clear,
    hint: '25 min steady focus',
  },
];

export interface BreathPattern {
  id: BreathMode;
  label: string;
  summary: string;
  inhaleSec: number;
  holdSec: number;
  exhaleSec: number;
}

export const BREATH_PATTERNS: Record<BreathMode, BreathPattern> = {
  calm: {
    id: 'calm',
    label: 'Calm 4-4-4',
    summary: 'Inhale 4s · Hold 4s · Exhale 4s',
    inhaleSec: 4,
    holdSec: 4,
    exhaleSec: 4,
  },
  stress: {
    id: 'stress',
    label: 'Quick stress',
    summary: 'In 2s · Top-up 1s · Out 6s',
    inhaleSec: 2,
    holdSec: 1,
    exhaleSec: 6,
  },
};

export const CHARM_IDS: readonly CharmId[] = [
  'bowler',
  'leaf',
  'teacup',
  'pup',
  'lantern',
  'feather',
  'sun',
  'pebble',
];

export const CHARMS: readonly CharmDefinition[] = [
  {
    id: 'bowler',
    name: 'Bowler Hat',
    description: 'You showed up for your first calm session.',
    assetPath: '/assets/charms/bowler.webp',
  },
  {
    id: 'leaf',
    name: 'Moss Leaf',
    description: 'You showed up on 3 different days.',
    assetPath: '/assets/charms/leaf.webp',
  },
  {
    id: 'teacup',
    name: 'Teacup',
    description: 'You saved a short note for 3 sessions.',
    assetPath: '/assets/charms/teacup.webp',
  },
  {
    id: 'pup',
    name: 'Sleeping Pup',
    description: 'You started a session even when it felt hard.',
    assetPath: '/assets/charms/pup.webp',
  },
  {
    id: 'lantern',
    name: 'Lantern',
    description: 'You spent a quiet session at night or in dark mode.',
    assetPath: '/assets/charms/lantern.webp',
  },
  {
    id: 'feather',
    name: 'Feather',
    description: 'You tried a 2 min start, urge wait, or bad-day reset.',
    assetPath: '/assets/charms/feather.webp',
  },
  {
    id: 'sun',
    name: 'Sun',
    description: 'You gathered 100 calm minutes in all.',
    assetPath: '/assets/charms/sun.webp',
  },
  {
    id: 'pebble',
    name: 'Pebble',
    description: 'You showed up on 7 different days.',
    assetPath: '/assets/charms/pebble.webp',
  },
];

export const CHARM_MAP: Record<CharmId, CharmDefinition> = CHARMS.reduce(
  (acc, charm) => {
    acc[charm.id] = charm;
    return acc;
  },
  {} as Record<CharmId, CharmDefinition>,
);

export const BODY_CHECK_CUES: readonly string[] = [
  'Drink a sip of water',
  'Drop your shoulders',
  'Look far away for 20 sec',
  'Take one easy stretch',
  'Unclench your jaw',
  'Rest your hands softly',
];

export const WEEKDAY_LABELS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
] as const;

export const COPY = {
  quickStart: 'Just sit for 2 min',
  alreadySaved: 'Already saved. You can trust it.',
  goodEnough: 'Good enough counts — you showed up.',
  returnReminder: 'Stay in the moment — your mind is clearing.',
  returnButton: 'Return',
  hardStartLabel: 'This felt hard to start',
  effortVaultTitle: 'I did it anyway',
  badDayRule: '3 min + 1 line still counts as a good day.',
  oneStepPlaceholder: 'One small step...',
  notePrompt: 'Write one thing you finished, learned, or noticed.',
  nextStepPrompt: 'Where should I start next time?',
  thoughtPlaceholder: 'Write it down and hide it...',
  thoughtHideButton: 'Hide till end',
  thoughtKeepButton: 'Save for later',
  thoughtLetGoButton: 'Let go',
  thoughtLimitReached:
    'You already saved 3 for today. Let one go to save more.',
  emptyNotes: 'No notes yet. One small step is plenty.',
  emptyEffortVault: 'Hard starts you finish will rest here.',
  emptyThoughts: 'Your thought box is quiet right now.',
  backupSaved: 'Backup saved safely on your device.',
  backupRestored: 'Your notes and charms are back safely.',
  backupInvalidJson:
    'That file does not look like a valid backup. Nothing was changed.',
  backupWrongVersion:
    'This backup uses a different version. Nothing was changed.',
  backupInvalidShape:
    'Some details in that backup file look broken. Nothing was changed.',
  disclaimer:
    'A friendly daily helper, not medical treatment. Talk to a doctor or therapist if thoughts feel too heavy.',
} as const;

export const DEFAULT_SOUND_LEVELS: SoundLevels = {
  rain: 0.45,
  brown: 0.25,
  wind: 0.2,
  muted: false,
};

export function createDefaultSettings(): AppSettings {
  return {
    theme: 'light',
    reducedMotion: false,
    soundLevels: { ...DEFAULT_SOUND_LEVELS },
    defaultMinutes: 25,
    breathMode: 'calm',
    hapticsEnabled: true,
    keepAwakeEnabled: true,
    notificationsEnabled: true,
    returnGuardEnabled: true,
    trustReminderEnabled: true,
    dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
    desktopLayout: 'sanctuary',
  };
}

export const DEFAULT_SETTINGS: AppSettings = createDefaultSettings();

export function createInitialState(): AppStateData {
  return {
    version: BACKUP_VERSION,
    sessions: [],
    thoughts: [],
    charms: [],
    settings: createDefaultSettings(),
    lastNextStep: '',
  };
}
