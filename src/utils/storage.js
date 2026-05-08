export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // LocalStorage can be disabled in private contexts.
  }
}

export function readCached(key, ttlMs) {
  const cached = readStorage(key, null)
  if (!cached?.timestamp || Date.now() - cached.timestamp > ttlMs) return null
  return cached.value
}

export function readCacheEntry(key) {
  return readStorage(key, null)
}

export function writeCached(key, value) {
  writeStorage(key, { timestamp: Date.now(), value })
}
