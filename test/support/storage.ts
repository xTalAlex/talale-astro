import { vi } from "vitest";

export type MockStorage = Storage & { values: Map<string, string> };

export function createStorageMock(
  initial: Record<string, string> = {},
): MockStorage {
  const values = new Map(Object.entries(initial));

  return {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, String(value));
    }),
    removeItem: vi.fn((key: string) => {
      values.delete(key);
    }),
    clear: vi.fn(() => {
      values.clear();
    }),
    key: vi.fn((index: number) => Array.from(values.keys())[index] ?? null),
    get length() {
      return values.size;
    },
    values,
  };
}

export function stubLocalStorage(initial: Record<string, string> = {}) {
  const storage = createStorageMock(initial);

  vi.stubGlobal("localStorage", storage);
  if (typeof window === "undefined") {
    vi.stubGlobal("window", { localStorage: storage });
  }

  return storage;
}
