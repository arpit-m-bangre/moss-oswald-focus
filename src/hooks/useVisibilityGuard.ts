import { useCallback, useEffect, useRef, useState } from 'react';

export interface AppStateListener {
  remove: () => void | Promise<void>;
}

/**
 * Optional native bridge slot for Step 14 (`@capacitor/app`).
 * Keeps Web and Android app-state detection behind a single contract.
 */
export interface AppStateBridge {
  addStateChangeListener: (
    callback: (isActive: boolean) => void,
  ) => AppStateListener | Promise<AppStateListener>;
}

let activeAppStateBridge: AppStateBridge | null = null;

export function setAppStateBridge(bridge: AppStateBridge | null): void {
  activeAppStateBridge = bridge;
}

export function resetAppStateBridge(): void {
  activeAppStateBridge = null;
}

export interface UseVisibilityGuardOptions {
  isRunning: boolean;
  enabled?: boolean;
  onLeave?: () => void;
  onReturn?: (leftWhileRunning: boolean) => void;
}

export interface UseVisibilityGuardResult {
  isVisible: boolean;
  leftWhileRunning: boolean;
  showReturnNudge: boolean;
  returnCount: number;
  dismissReturnNudge: () => void;
}

function getInitialVisibility(): boolean {
  if (typeof document === 'undefined') return true;
  return document.visibilityState !== 'hidden';
}

/**
 * Tracks leaving and returning during an active focus session using the
 * Web Page Visibility API plus an optional native bridge slot for Step 14.
 */
export function useVisibilityGuard({
  isRunning,
  enabled = true,
  onLeave,
  onReturn,
}: UseVisibilityGuardOptions): UseVisibilityGuardResult {
  const [isVisible, setIsVisible] = useState<boolean>(getInitialVisibility);
  const [leftWhileRunning, setLeftWhileRunning] = useState<boolean>(false);
  const [showReturnNudge, setShowReturnNudge] = useState<boolean>(false);
  const [returnCount, setReturnCount] = useState<number>(0);

  const isRunningRef = useRef(isRunning);
  const enabledRef = useRef(enabled);
  const onLeaveRef = useRef(onLeave);
  const onReturnRef = useRef(onReturn);
  const isVisibleRef = useRef(isVisible);
  const leftWhileRunningRef = useRef(false);

  isRunningRef.current = isRunning;
  enabledRef.current = enabled;
  onLeaveRef.current = onLeave;
  onReturnRef.current = onReturn;

  useEffect(() => {
    if (!isRunning) {
      leftWhileRunningRef.current = false;
      setLeftWhileRunning(false);
    }
  }, [isRunning]);

  const dismissReturnNudge = useCallback(() => {
    leftWhileRunningRef.current = false;
    setLeftWhileRunning(false);
    setShowReturnNudge(false);
  }, []);

  useEffect(() => {
    const handleStateChange = (active: boolean) => {
      if (active === isVisibleRef.current) return;
      isVisibleRef.current = active;
      setIsVisible(active);

      if (!active) {
        if (enabledRef.current && isRunningRef.current) {
          leftWhileRunningRef.current = true;
          setLeftWhileRunning(true);
          onLeaveRef.current?.();
        }
        return;
      }

      const wasFocusLeave =
        leftWhileRunningRef.current && enabledRef.current && isRunningRef.current;

      if (wasFocusLeave) {
        setShowReturnNudge(true);
        setReturnCount((prev) => prev + 1);
      } else {
        setLeftWhileRunning(false);
      }
      leftWhileRunningRef.current = false;
      onReturnRef.current?.(wasFocusLeave);
    };

    const handleVisibilityChange = () => {
      if (typeof document === 'undefined') return;
      handleStateChange(document.visibilityState !== 'hidden');
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    let cancelled = false;
    let bridgeListener: AppStateListener | null = null;

    if (activeAppStateBridge) {
      const maybePromise = activeAppStateBridge.addStateChangeListener(handleStateChange);
      if (maybePromise instanceof Promise) {
        void maybePromise
          .then((listener) => {
            if (cancelled) {
              void Promise.resolve(listener.remove()).catch(() => {});
            } else {
              bridgeListener = listener;
            }
          })
          .catch(() => {
            // Safe silent fallback to Web Visibility API.
          });
      } else {
        bridgeListener = maybePromise;
      }
    }

    return () => {
      cancelled = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (bridgeListener) {
        void Promise.resolve(bridgeListener.remove()).catch(() => {});
      }
    };
  }, []);

  return {
    isVisible,
    leftWhileRunning,
    showReturnNudge,
    returnCount,
    dismissReturnNudge,
  };
}
