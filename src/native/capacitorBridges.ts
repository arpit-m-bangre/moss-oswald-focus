import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Preferences } from '@capacitor/preferences';
import { StatusBar, Style } from '@capacitor/status-bar';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { setBackButtonBridge } from '../hooks/useBackButton';
import { setHapticsBridge, type HapticKind } from '../hooks/useHaptics';
import { setAppStateBridge } from '../hooks/useVisibilityGuard';
import { setWakeLockBridge } from '../hooks/useWakeLock';
import { setStorageAdapter } from '../storage/adapter';
import type { ThemeMode } from '../types';

export const FINISH_NOTIFICATION_ID = 1001;
export const FINISH_CHANNEL_ID = 'oswald-calm-finish';
export const FINISH_NOTIFICATION_TITLE = 'Oswald Focus';
export const FINISH_NOTIFICATION_BODY =
  'Oswald cleared the fog — come write one calm line.';

const STATUS_BAR_COLORS: Record<ThemeMode, string> = {
  light: '#ECEFE9',
  dark: '#0F1517',
};

let initialized = false;
let channelReady = false;

function isNative(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

async function ensureNotificationChannel(): Promise<void> {
  if (!isNative() || channelReady) return;
  try {
    await LocalNotifications.createChannel({
      id: FINISH_CHANNEL_ID,
      name: 'Calm Finish Reminders',
      description: 'Soft reminder when your focus timer finishes.',
      importance: 3,
      visibility: 0,
      vibration: false,
      lights: true,
      lightColor: '#5E7E66',
    });
    channelReady = true;
  } catch {
    // Keep silent if channel creation is unsupported on older/mocked runtimes.
  }
}

/**
 * Syncs the native Android status bar background and icon contrast with theme.
 * Light theme (#ECEFE9) -> dark icons (Style.Light).
 * Dark theme (#0F1517) -> light icons (Style.Dark).
 */
export async function syncNativeStatusBar(theme: ThemeMode): Promise<void> {
  if (!isNative()) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: STATUS_BAR_COLORS[theme] });
    await StatusBar.setStyle({
      style: theme === 'dark' ? Style.Dark : Style.Light,
    });
  } catch {
    // Safe no-op if StatusBar plugin is unavailable.
  }
}

/**
 * Schedules a gentle local notification for when the active focus timer ends.
 * Requests permission softly only when starting a real timer on native Android.
 */
export async function scheduleFinishNotification(endMs: number): Promise<void> {
  if (!isNative()) return;
  if (!Number.isFinite(endMs) || endMs <= Date.now() + 1000) return;

  try {
    let perms = await LocalNotifications.checkPermissions();
    if (perms.display === 'prompt' || perms.display === 'prompt-with-rationale') {
      perms = await LocalNotifications.requestPermissions();
    }
    if (perms.display !== 'granted') return;

    await ensureNotificationChannel();
    await LocalNotifications.cancel({
      notifications: [{ id: FINISH_NOTIFICATION_ID }],
    });

    await LocalNotifications.schedule({
      notifications: [
        {
          id: FINISH_NOTIFICATION_ID,
          title: FINISH_NOTIFICATION_TITLE,
          body: FINISH_NOTIFICATION_BODY,
          channelId: FINISH_CHANNEL_ID,
          smallIcon: 'ic_stat_oswald',
          iconColor: '#5E7E66',
          schedule: {
            at: new Date(endMs),
            allowWhileIdle: true,
          },
        },
      ],
    });
  } catch {
    // Never interrupt a focus session if notifications are denied or unavailable.
  }
}

/**
 * Cancels any pending focus-finish notification cleanly.
 */
export async function cancelFinishNotification(): Promise<void> {
  if (!isNative()) return;
  try {
    await LocalNotifications.cancel({
      notifications: [{ id: FINISH_NOTIFICATION_ID }],
    });
  } catch {
    // Safe silent no-op.
  }
}

function pulseNativeHaptic(kind: HapticKind): Promise<void> {
  switch (kind) {
    case 'hold':
      return Haptics.selectionChanged();
    case 'exhale':
      return Haptics.impact({ style: ImpactStyle.Medium });
    case 'inhale':
    case 'soft':
    default:
      return Haptics.impact({ style: ImpactStyle.Light });
  }
}

/**
 * Wires Capacitor native plugins into existing app hook/adapter slots.
 * Safe no-op on Web preview and Vitest so non-native runtimes stay untouched.
 */
export function initNativeBridges(): void {
  if (initialized || !isNative()) return;
  initialized = true;

  setStorageAdapter({
    async getItem(key: string): Promise<string | null> {
      try {
        const result = await Preferences.get({ key });
        return result.value;
      } catch {
        return null;
      }
    },
    async setItem(key: string, value: string): Promise<void> {
      try {
        await Preferences.set({ key, value });
      } catch {
        // Safe silent fallback.
      }
    },
    async removeItem(key: string): Promise<void> {
      try {
        await Preferences.remove({ key });
      } catch {
        // Safe silent fallback.
      }
    },
  });

  setAppStateBridge({
    addStateChangeListener(callback) {
      return CapApp.addListener('appStateChange', ({ isActive }) => {
        callback(isActive);
      });
    },
  });

  setBackButtonBridge({
    addBackButtonListener(handler) {
      return CapApp.addListener('backButton', () => {
        handler();
      });
    },
  });

  setHapticsBridge({
    pulse(kind) {
      return pulseNativeHaptic(kind);
    },
  });

  setWakeLockBridge({
    keepAwake() {
      return KeepAwake.keepAwake();
    },
    allowSleep() {
      return KeepAwake.allowSleep();
    },
  });

  const initialTheme: ThemeMode =
    typeof document !== 'undefined' &&
    document.documentElement.dataset.theme === 'dark'
      ? 'dark'
      : 'light';
  void syncNativeStatusBar(initialTheme);
  void ensureNotificationChannel();
}
