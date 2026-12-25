import { localStorageAdapter, type StorageAdapter } from './adapter';

/**
 * Minimal structural subset of `chrome.storage.local` so Web, Android, and
 * test builds stay type-safe without requiring `@types/chrome`.
 */
export interface ChromeStorageAreaLike {
  get(keys: string | string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
}

interface ChromeGlobalLike {
  storage?: {
    local?: ChromeStorageAreaLike;
  };
}

function getChromeStorageLocal(): ChromeStorageAreaLike | null {
  try {
    const scope = globalThis as typeof globalThis & { chrome?: ChromeGlobalLike };
    const area = scope.chrome?.storage?.local;
    if (
      area &&
      typeof area.get === 'function' &&
      typeof area.set === 'function' &&
      typeof area.remove === 'function'
    ) {
      return area;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Creates a `StorageAdapter` backed by `chrome.storage.local` (or an injected
 * compatible area for testing). Falls back safely to `localStorageAdapter`
 * when `chrome.storage.local` is unavailable.
 */
export function createChromeStorageAdapter(
  area?: ChromeStorageAreaLike | null,
): StorageAdapter {
  const resolveArea = () => area ?? getChromeStorageLocal();

  return {
    async getItem(key: string): Promise<string | null> {
      const storage = resolveArea();
      if (!storage) {
        return localStorageAdapter.getItem(key);
      }
      try {
        const result = await storage.get(key);
        const value = result[key];
        return typeof value === 'string' ? value : null;
      } catch {
        return null;
      }
    },
    async setItem(key: string, value: string): Promise<void> {
      const storage = resolveArea();
      if (!storage) {
        await localStorageAdapter.setItem(key, value);
        return;
      }
      try {
        await storage.set({ [key]: value });
      } catch {
        // Ignore quota or context-invalidated errors safely so sessions never crash.
      }
    },
    async removeItem(key: string): Promise<void> {
      const storage = resolveArea();
      if (!storage) {
        await localStorageAdapter.removeItem(key);
        return;
      }
      try {
        await storage.remove(key);
      } catch {
        // Ignore removal errors safely.
      }
    },
  };
}

export const chromeStorageAdapter: StorageAdapter = createChromeStorageAdapter();
