export const readStorage = (storage: Storage, key: string, fallback = ""): string => {
  try {
    return storage.getItem(key) ?? fallback;
  } catch (error) {
    return fallback;
  }
};

export const writeStorage = (storage: Storage, key: string, value: string): void => {
  try {
    storage.setItem(key, value);
  } catch (error) {
    console.error(`writeStorage failed for ${key}`, error);
  }
};

export const removeStorage = (storage: Storage, key: string): void => {
  try {
    storage.removeItem(key);
  } catch (error) {
    console.error(`removeStorage failed for ${key}`, error);
  }
};

export const readJSON = <T>(storage: Storage, key: string, fallback: T): T => {
  const raw = readStorage(storage, key);
  if (!raw) return fallback;

  try {
    return JSON.parse(raw) as T;
  } catch (error) {
    return fallback;
  }
};

export const writeJSON = (storage: Storage, key: string, value: unknown): void => {
  writeStorage(storage, key, JSON.stringify(value));
};
