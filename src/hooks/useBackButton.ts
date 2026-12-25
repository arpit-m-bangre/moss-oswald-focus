import { useEffect, useRef } from 'react';

export type BackButtonHandler = () => boolean | void;

export interface BackButtonListener {
  remove: () => void | Promise<void>;
}

/**
 * Optional native bridge slot for Step 14 (`@capacitor/app` backButton event).
 */
export interface BackButtonBridge {
  addBackButtonListener: (
    handler: () => void,
  ) => BackButtonListener | Promise<BackButtonListener>;
}

const handlerStack: BackButtonHandler[] = [];
let activeBackButtonBridge: BackButtonBridge | null = null;
let activeBridgeListener: BackButtonListener | null = null;
let bridgeSubscriptionVersion = 0;

function detachBridgeListener(): void {
  bridgeSubscriptionVersion += 1;
  const listener = activeBridgeListener;
  activeBridgeListener = null;
  if (listener) {
    void Promise.resolve(listener.remove()).catch(() => {});
  }
}

function attachBridgeListener(): void {
  detachBridgeListener();
  if (!activeBackButtonBridge) return;

  const currentVersion = bridgeSubscriptionVersion;
  const maybePromise = activeBackButtonBridge.addBackButtonListener(() => {
    dispatchBackButton();
  });

  if (maybePromise instanceof Promise) {
    void maybePromise
      .then((listener) => {
        if (currentVersion !== bridgeSubscriptionVersion) {
          void Promise.resolve(listener.remove()).catch(() => {});
        } else {
          activeBridgeListener = listener;
        }
      })
      .catch(() => {
        // Safe silent fallback if native bridge fails to attach.
      });
  } else {
    activeBridgeListener = maybePromise;
  }
}

export function setBackButtonBridge(bridge: BackButtonBridge | null): void {
  activeBackButtonBridge = bridge;
  if (bridge) {
    attachBridgeListener();
  } else {
    detachBridgeListener();
  }
}

export function resetBackButtonBridge(): void {
  setBackButtonBridge(null);
}

/**
 * Pushes a hardware back handler onto the LIFO stack.
 * Returns an idempotent cleanup function that removes this handler.
 */
export function pushBackHandler(handler: BackButtonHandler): () => void {
  handlerStack.push(handler);
  let removed = false;
  return () => {
    if (removed) return;
    removed = true;
    const index = handlerStack.lastIndexOf(handler);
    if (index !== -1) {
      handlerStack.splice(index, 1);
    }
  };
}

/**
 * Dispatches a back-button press through the LIFO stack from top to bottom.
 * Stops at the first handler returning `true` or `undefined` (`void`).
 * Returns `true` if a handler consumed the press, `false` otherwise.
 */
export function dispatchBackButton(): boolean {
  for (let i = handlerStack.length - 1; i >= 0; i -= 1) {
    const handler = handlerStack[i];
    const result = handler();
    if (result !== false) {
      return true;
    }
  }
  return false;
}

export function clearBackHandlers(): void {
  handlerStack.length = 0;
}

/**
 * Registers a back-button handler in the shared LIFO stack while `enabled`.
 * Uses a ref so updated closures never reorder stack priority.
 */
export function useBackButton(
  handler: BackButtonHandler,
  enabled = true,
): void {
  const handlerRef = useRef<BackButtonHandler>(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    const stableHandler: BackButtonHandler = () => handlerRef.current();
    return pushBackHandler(stableHandler);
  }, [enabled]);
}
