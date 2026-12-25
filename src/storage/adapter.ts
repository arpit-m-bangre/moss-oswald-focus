/**
 * Minimal async key-value storage contract.
 * Step 14 swaps in @capacitor/preferences on Android;
 * Phase 2 swaps in chrome.storage.local for the browser extension.
 */
export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export function createMemoryStorageAdapter(
  initial: Record<string, string> = {},
): StorageAdapter {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    async getItem(key: string): Promise<string | null> {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    async setItem(key: string, value: string): Promise<void> {
      store.set(key, value);
    },
    async removeItem(key: string): Promise<void> {
      store.delete(key);
    },
  };
}

export const memoryStorageAdapter: StorageAdapter = createMemoryStorageAdapter();

function getBrowserLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

export const localStorageAdapter: StorageAdapter = {
  async getItem(key: string): Promise<string | null> {
    const storage = getBrowserLocalStorage();
    if (!storage) {
      return memoryStorageAdapter.getItem(key);
    }
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  },
  async setItem(key: string, value: string): Promise<void> {
    const storage = getBrowserLocalStorage();
    if (!storage) {
      await memoryStorageAdapter.setItem(key, value);
      return;
    }
    try {
      storage.setItem(key, value);
    } catch {
      // Ignore quota or private-mode errors safely so sessions never crash.
    }
  },
  async removeItem(key: string): Promise<void> {
    const storage = getBrowserLocalStorage();
    if (!storage) {
      await memoryStorageAdapter.removeItem(key);
      return;
    }
    try {
      storage.removeItem(key);
    } catch {
      // Ignore removal errors safely.
    }
  },
};

let activeAdapter: StorageAdapter = localStorageAdapter;

export function getStorageAdapter(): StorageAdapter {
  return activeAdapter;
}

export function setStorageAdapter(adapter: StorageAdapter): void {
  activeAdapter = adapter;
}

export function resetStorageAdapter(): void {
  activeAdapter = localStorageAdapter;
}
