import { useCallback, useRef } from 'react';

export type HapticKind = 'inhale' | 'hold' | 'exhale' | 'soft';

/**
 * Optional native bridge slot for Step 14 (`@capacitor/haptics`).
 */
export interface HapticsBridge {
  pulse: (kind: HapticKind) => void | Promise<void>;
}

let activeHapticsBridge: HapticsBridge | null = null;

export function setHapticsBridge(bridge: HapticsBridge | null): void {
  activeHapticsBridge = bridge;
}

export function resetHapticsBridge(): void {
  activeHapticsBridge = null;
}

const WEB_PATTERNS: Record<HapticKind, number | number[]> = {
  inhale: 18,
  hold: [10, 40, 10],
  exhale: 28,
  soft: 12,
};

function canWebVibrate(): boolean {
  return (
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
  );
}

export interface UseHapticsOptions {
  enabled?: boolean;
}

export interface UseHapticsResult {
  pulse: (kind: HapticKind) => void;
  isSupported: boolean;
}

/**
 * Gentle tactile feedback hook with Web `navigator.vibrate` fallback and a
 * Capacitor Haptics bridge slot for Step 14.
 */
export function useHaptics({
  enabled = true,
}: UseHapticsOptions = {}): UseHapticsResult {
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const pulse = useCallback((kind: HapticKind) => {
    if (!enabledRef.current) return;

    if (activeHapticsBridge) {
      try {
        void Promise.resolve(activeHapticsBridge.pulse(kind)).catch(() => {
          // Safe silent failure if native haptics are unavailable.
        });
      } catch {
        // Safe silent failure.
      }
      return;
    }

    if (!canWebVibrate()) return;
    try {
      navigator.vibrate(WEB_PATTERNS[kind]);
    } catch {
      // Safe silent failure on restricted browsers/WebViews.
    }
  }, []);

  return {
    pulse,
    isSupported: activeHapticsBridge !== null || canWebVibrate(),
  };
}
