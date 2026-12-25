import {
  ACTIVE_TIMER_KEY,
  FINISH_NOTIFICATION_MESSAGE,
  FINISH_NOTIFICATION_TITLE,
  FOCUS_ALARM_NAME,
  getChromeApi,
  type ActiveTimerState,
} from './shared';

async function markTimerCompleted(): Promise<void> {
  const chrome = getChromeApi();
  const area = chrome?.storage?.local;
  if (!area) return;

  try {
    const result = await area.get(ACTIVE_TIMER_KEY);
    const raw = result[ACTIVE_TIMER_KEY];
    const current =
      typeof raw === 'string'
        ? (JSON.parse(raw) as ActiveTimerState)
        : raw && typeof raw === 'object'
          ? (raw as ActiveTimerState)
          : null;

    if (!current || current.status !== 'running') {
      return;
    }

    const updated: ActiveTimerState = {
      ...current,
      status: 'completed',
      targetEndMs: null,
      pausedRemainingMs: 0,
      completedAtMs: Date.now(),
    };

    await area.set({ [ACTIVE_TIMER_KEY]: updated });
  } catch {
    // Keep service worker resilient on storage errors.
  }
}

function showGentleNotification(): void {
  const chrome = getChromeApi();
  try {
    chrome?.notifications?.create(FOCUS_ALARM_NAME, {
      type: 'basic',
      iconUrl: 'icons/icon-128.png',
      title: FINISH_NOTIFICATION_TITLE,
      message: FINISH_NOTIFICATION_MESSAGE,
      silent: true,
    });
  } catch {
    // Ignore if notifications are muted by OS/browser.
  }
}

async function clearBadge(): Promise<void> {
  const chrome = getChromeApi();
  try {
    await chrome?.action?.setBadgeText?.({ text: '' });
  } catch {
    // Safe no-op.
  }
}

function initBackgroundWorker(): void {
  const chrome = getChromeApi();
  if (!chrome) return;

  chrome.runtime?.onInstalled?.addListener(() => {
    try {
      void chrome.action?.setBadgeBackgroundColor?.({ color: '#5E7E66' });
      void clearBadge();
    } catch {
      // Safe no-op.
    }
  });

  chrome.alarms?.onAlarm?.addListener((alarm) => {
    if (alarm.name !== FOCUS_ALARM_NAME) return;
    showGentleNotification();
    void clearBadge();
    void markTimerCompleted();
  });

  chrome.runtime?.onMessage?.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;
    const msg = message as { type?: string; whenMs?: number; text?: string };

    if (msg.type === 'oswald:start-alarm' && typeof msg.whenMs === 'number') {
      chrome.alarms?.create(FOCUS_ALARM_NAME, { when: msg.whenMs });
      sendResponse({ ok: true });
      return false;
    }

    if (msg.type === 'oswald:clear-alarm') {
      void Promise.resolve(chrome.alarms?.clear(FOCUS_ALARM_NAME)).then(() => {
        void clearBadge();
        sendResponse({ ok: true });
      });
      return true;
    }

    if (msg.type === 'oswald:set-badge' && typeof msg.text === 'string') {
      void Promise.resolve(chrome.action?.setBadgeText?.({ text: msg.text })).then(
        () => sendResponse({ ok: true }),
      );
      return true;
    }

    return false;
  });
}

initBackgroundWorker();
