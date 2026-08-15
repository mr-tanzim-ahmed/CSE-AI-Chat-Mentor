export function safeReadStorage(storage, key, fallback = null) {
  if (!storage || typeof storage.getItem !== 'function') {
    return fallback;
  }

  try {
    const value = storage.getItem(key);
    if (value === null) {
      return fallback;
    }

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  } catch (error) {
    console.error(`Storage read failed for ${key}:`, error);
    return fallback;
  }
}

export function safeWriteStorage(storage, key, value) {
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  try {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    storage.setItem(key, serialized);
    return true;
  } catch (error) {
    console.error(`Storage write failed for ${key}:`, error);
    return false;
  }
}
