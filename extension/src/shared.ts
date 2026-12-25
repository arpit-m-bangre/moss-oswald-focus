import type { SessionMode } from '../../src/types';

export const FOCUS_ALARM_NAME = 'oswald-focus-finish';
export const ACTIVE_TIMER_KEY = 'oswald_focus_active_timer_v1';
export const FINISH_NOTIFICATION_TITLE = 'Oswald · Focus';
export const FINISH_NOTIFICATION_MESSAGE =
  'Oswald cleared the fog — write one calm line.';

export interface ActiveTimerState {
  status: 'running' | 'paused' | 'completed';
  mode: SessionMode;
  plannedMinutes: number;
  intention: string;
  startedAtMs: number;
  targetEndMs: number | null;
  pausedRemainingMs: number;
  completedAtMs?: number;
}

export interface ChromeAlarmLike {
  name: string;
}

export interface ChromeApiLike {
  storage?: {
    local?: {
      get: (keys: string | string[]) => Promise<Record<string, unknown>>;
      set: (items: Record<string, unknown>) => Promise<void>;
      remove: (keys: string | string[]) => Promise<void>;
    };
  };
  alarms?: {
    create: (name: string, alarmInfo: { when: number }) => void;
    clear: (name: string) => Promise<boolean> | void;
    onAlarm?: {
      addListener: (cb: (alarm: ChromeAlarmLike) => void) => void;
    };
  };
  notifications?: {
    create: (
      notificationId: string,
      options: {
        type: 'basic';
        iconUrl: string;
        title: string;
        message: string;
        silent?: boolean;
      },
    ) => void;
  };
  action?: {
    setBadgeText?: (details: { text: string }) => Promise<void> | void;
    setBadgeBackgroundColor?: (details: { color: string }) => Promise<void> | void;
  };
  runtime?: {
    onInstalled?: {
      addListener: (cb: () => void) => void;
    };
    onMessage?: {
      addListener: (
        cb: (
          message: unknown,
          sender: unknown,
          sendResponse: (response?: unknown) => void,
        ) => boolean | void,
      ) => void;
    };
  };
}

export function getChromeApi(): ChromeApiLike | null {
  try {
    const scope = globalThis as typeof globalThis & { chrome?: ChromeApiLike };
    return scope.chrome ?? null;
  } catch {
    return null;
  }
}

export async function readActiveTimer(): Promise<ActiveTimerState | null> {
  const chrome = getChromeApi();
  const area = chrome?.storage?.local;
  if (!area) {
    try {
      const raw = globalThis.localStorage?.getItem(ACTIVE_TIMER_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as ActiveTimerState;
    } catch {
      return null;
    }
  }
  try {
    const res = await area.get(ACTIVE_TIMER_KEY);
    const val = res[ACTIVE_TIMER_KEY];
    if (typeof val === 'string') {
      return JSON.parse(val) as ActiveTimerState;
    }
    if (val && typeof val === 'object') {
      return val as ActiveTimerState;
    }
    return null;
  } catch {
    return null;
  }
}

export async function writeActiveTimer(
  state: ActiveTimerState | null,
): Promise<void> {
  const chrome = getChromeApi();
  const area = chrome?.storage?.local;
  if (!area) {
    try {
      if (state === null) {
        globalThis.localStorage?.removeItem(ACTIVE_TIMER_KEY);
      } else {
        globalThis.localStorage?.setItem(ACTIVE_TIMER_KEY, JSON.stringify(state));
      }
    } catch {
      // Ignore storage fallback errors.
    }
    return;
  }
  try {
    if (state === null) {
      await area.remove(ACTIVE_TIMER_KEY);
    } else {
      await area.set({ [ACTIVE_TIMER_KEY]: state });
    }
  } catch {
    // Ignore chrome.storage errors safely.
  }
}

export function scheduleFocusAlarm(targetEndMs: number): void {
  const chrome = getChromeApi();
  try {
    chrome?.alarms?.create(FOCUS_ALARM_NAME, { when: targetEndMs });
  } catch {
    // Safe no-op outside extension context.
  }
}

export async function clearFocusAlarm(): Promise<void> {
  const chrome = getChromeApi();
  try {
    await chrome?.alarms?.clear(FOCUS_ALARM_NAME);
  } catch {
    // Safe no-op outside extension context.
  }
}

export async function setBadgeText(text: string): Promise<void> {
  const chrome = getChromeApi();
  try {
    await chrome?.action?.setBadgeText?.({ text });
    if (text && chrome?.action?.setBadgeBackgroundColor) {
      await chrome.action.setBadgeBackgroundColor({ color: '#5E7E66' });
    }
  } catch {
    // Safe no-op outside extension context.
  }
}
