import AsyncStorage from '@react-native-async-storage/async-storage';

const FALLBACK_PREFIX = 'reminderapp:';

export async function getItem<T>(key: string): Promise<T | null> {
  try {
    const value = await AsyncStorage.getItem(FALLBACK_PREFIX + key);
    if (value === null) return null;
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(FALLBACK_PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore
  }
}