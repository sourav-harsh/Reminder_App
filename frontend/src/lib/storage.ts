/**
 * chrome.storage.local with a localStorage fallback, so the same code runs in a
 * browser tab during `npm run dev`.
 */

const FALLBACK_PREFIX = 'reminderapp:';

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);
}

export async function getItem<T>(key: string): Promise<T | null> {
  if (hasChromeStorage()) {
    try {
      const result = await chrome.storage.local.get(key);
      const value = result[key];
      return value === undefined ? null : (value as T);
    } catch {
      // fall through to localStorage
    }
  }
  const raw = localStorage.getItem(FALLBACK_PREFIX + key);
  if (raw === null) {
    return null;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function setItem<T>(key: string, value: T): Promise<void> {
  if (hasChromeStorage()) {
    try {
      await chrome.storage.local.set({ [key]: value });
      return;
    } catch {
      // fall through to localStorage
    }
  }
  localStorage.setItem(FALLBACK_PREFIX + key, JSON.stringify(value));
}