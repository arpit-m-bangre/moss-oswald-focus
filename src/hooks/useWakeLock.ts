import { useEffect, useState } from 'react';

/**
 * Optional native bridge slot for Step 14 (`@capacitor-community/keep-awake`).
 */
export interface WakeLockBridge {
  keepAwake: () => void | Promise<void>;
  allowSleep: () => void | Promise<void>;
}

let activeWakeLockBridge: WakeLockBridge | null = null;

export function setWakeLockBridge(bridge: WakeLockBridge | null): void {
  activeWakeLockBridge = bridge;
}

export function resetWakeLockBridge(): void {
  activeWakeLockBridge = null;
}

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

interface WakeLockLike {
  request: (type: 'screen') => Promise<WakeLockSentinelLike>;
}

function getWebWakeLock(): WakeLockLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as { wakeLock?: WakeLockLike };
  return nav.wakeLock && typeof nav.wakeLock.request === 'function'
    ? nav.wakeLock
    : null;
}

export interface UseWakeLockOptions {
  active: boolean;
  enabled?: boolean;
}

export interface UseWakeLockResult {
  isActive: boolean;
  isSupported: boolean;
}

/**
 * Keeps the screen gently awake during active focus using browser Wake Lock
 * API with a safe silent fallback and a Capacitor KeepAwake slot for Step 14.
 */
export function useWakeLock({
  active,
  enabled = true,
}: UseWakeLockOptions): UseWakeLockResult {
  const shouldKeepAwake = active && enabled;
  const isSupported = activeWakeLockBridge !== null || getWebWakeLock() !== null;
  const [isActive, setIsActive] = useState<boolean>(false);

  useEffect(() => {
    if (!shouldKeepAwake) {
      setIsActive(false);
      return;
    }

    let cancelled = false;
    let sentinel: WakeLockSentinelLike | null = null;
    const bridge = activeWakeLockBridge;

    const releaseWebLock = () => {
      if (!sentinel) return;
      const current = sentinel;
      sentinel = null;
      if (!current.released) {
        void Promise.resolve(current.release()).catch(() => {});
      }
    };

    const requestLock = async () => {
      if (cancelled) return;

      if (bridge) {
        try {
          await bridge.keepAwake();
          if (!cancelled) {
            setIsActive(true);
          } else {
            void Promise.resolve(bridge.allowSleep()).catch(() => {});
          }
        } catch {
          if (!cancelled) setIsActive(false);
        }
        return;
      }

      const webLock = getWebWakeLock();
      if (!webLock) {
        if (!cancelled) setIsActive(false);
        return;
      }

      try {
        const nextSentinel = await webLock.request('screen');
        if (cancelled) {
          void Promise.resolve(nextSentinel.release()).catch(() => {});
          return;
        }
        sentinel = nextSentinel;
        setIsActive(true);
      } catch {
        // Fails silently when unsupported or denied (e.g., low battery / jsdom).
        if (!cancelled) setIsActive(false);
      }
    };

    const handleVisibilityChange = () => {
      if (typeof document === 'undefined') return;
      if (document.visibilityState === 'visible' && !bridge) {
        if (!sentinel || sentinel.released) {
          void requestLock();
        }
      }
    };

    void requestLock();

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      cancelled = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (bridge) {
        void Promise.resolve(bridge.allowSleep()).catch(() => {});
      } else {
        releaseWebLock();
      }
      setIsActive(false);
    };
  }, [shouldKeepAwake]);

  return {
    isActive,
    isSupported,
  };
}
