import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createChromeStorageAdapter,
  type ChromeStorageAreaLike,
} from '../storage/chromeAdapter';

function createMockChromeArea(initial: Record<string, unknown> = {}) {
  const data = new Map<string, unknown>(Object.entries(initial));
  const area: ChromeStorageAreaLike = {
    get: vi.fn(async (keys: string | string[]) => {
      const keyList = Array.isArray(keys) ? keys : [keys];
      const out: Record<string, unknown> = {};
      for (const key of keyList) {
        if (data.has(key)) {
          out[key] = data.get(key);
        }
      }
      return out;
    }),
    set: vi.fn(async (items: Record<string, unknown>) => {
      for (const [key, value] of Object.entries(items)) {
        data.set(key, value);
      }
    }),
    remove: vi.fn(async (keys: string | string[]) => {
      const keyList = Array.isArray(keys) ? keys : [keys];
      for (const key of keyList) {
        data.delete(key);
      }
    }),
  };
  return { area, data };
}

describe('createChromeStorageAdapter', () => {
  const originalChrome = (globalThis as { chrome?: unknown }).chrome;

  afterEach(() => {
    if (originalChrome === undefined) {
      delete (globalThis as { chrome?: unknown }).chrome;
    } else {
      (globalThis as { chrome?: unknown }).chrome = originalChrome;
    }
    window.localStorage.clear();
  });

  it('reads, writes, and removes string values via chrome.storage.local', async () => {
    const { area } = createMockChromeArea();
    (globalThis as { chrome?: unknown }).chrome = { storage: { local: area } };

    const adapter = createChromeStorageAdapter();

    expect(await adapter.getItem('moss_test')).toBeNull();
    await adapter.setItem('moss_test', '{"calm":true}');
    expect(await adapter.getItem('moss_test')).toBe('{"calm":true}');

    await adapter.removeItem('moss_test');
    expect(await adapter.getItem('moss_test')).toBeNull();
    expect(area.get).toHaveBeenCalledWith('moss_test');
    expect(area.set).toHaveBeenCalledWith({ moss_test: '{"calm":true}' });
    expect(area.remove).toHaveBeenCalledWith('moss_test');
  });

  it('returns null for non-string values stored under a key', async () => {
    const { area } = createMockChromeArea({ non_string: 42 });
    const adapter = createChromeStorageAdapter(area);

    expect(await adapter.getItem('non_string')).toBeNull();
  });

  it('falls back safely when chrome.storage.local is unavailable', async () => {
    delete (globalThis as { chrome?: unknown }).chrome;
    const adapter = createChromeStorageAdapter();

    await adapter.setItem('fallback_key', 'saved');
    expect(await adapter.getItem('fallback_key')).toBe('saved');
    await adapter.removeItem('fallback_key');
    expect(await adapter.getItem('fallback_key')).toBeNull();
  });
});
