// Safe storage polyfill/wrapper that works in all browsers, iframes, and local content:// / file:/// origins
// where window.localStorage may throw DOMException SecurityError or be undefined.

class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    const keys = Array.from(this.store.keys());
    return keys[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const memoryStore = new MemoryStorage();

function getSafeStorage(): Storage {
  try {
    if (typeof window !== 'undefined' && 'localStorage' in window && window.localStorage) {
      // Test read/write to ensure it doesn't throw in sandboxed/content:// origins
      const testKey = '__writerstm_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return window.localStorage;
    }
  } catch {
    // Sandboxed or local file origin blocks localStorage
  }
  return memoryStore;
}

export const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      return getSafeStorage().getItem(key);
    } catch {
      return memoryStore.getItem(key);
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      getSafeStorage().setItem(key, value);
    } catch {
      memoryStore.setItem(key, value);
    }
  },
  removeItem: (key: string): void => {
    try {
      getSafeStorage().removeItem(key);
    } catch {
      memoryStore.removeItem(key);
    }
  }
};
