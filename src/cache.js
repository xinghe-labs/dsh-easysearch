/**
 * Lightweight in-process LRU search cache with configurable per-lookup TTL.
 *
 * Eliminates repeated child-process spawns and network round-trips when a DSH
 * agent retries or revisits identical search queries within a short window.
 */

export const DEFAULT_CACHE_MAX_ENTRIES = 50;

export function createSearchCache({ maxEntries = DEFAULT_CACHE_MAX_ENTRIES } = {}) {
  const cap = Number.isFinite(maxEntries) && maxEntries > 0 ? Math.trunc(maxEntries) : DEFAULT_CACHE_MAX_ENTRIES;
  const entries = new Map();
  let hits = 0;
  let misses = 0;

  function pruneExpired(now) {
    for (const [k, entry] of entries) {
      if (entry.expiresAt <= now) entries.delete(k);
    }
  }

  function get(key, ttlSec) {
    const ttl = Number(ttlSec);
    if (!Number.isFinite(ttl) || ttl <= 0) return undefined;
    const entry = entries.get(key);
    if (!entry) {
      misses += 1;
      return undefined;
    }
    const now = Date.now();
    if (entry.expiresAt <= now) {
      entries.delete(key);
      misses += 1;
      return undefined;
    }
    // Refresh LRU recency.
    entries.delete(key);
    entries.set(key, entry);
    hits += 1;
    return structuredClone(entry.value);
  }

  function set(key, value, ttlSec) {
    const ttl = Number(ttlSec);
    if (!Number.isFinite(ttl) || ttl <= 0) return;
    const now = Date.now();
    pruneExpired(now);
    if (entries.has(key)) entries.delete(key);
    while (entries.size >= cap) {
      const oldestKey = entries.keys().next().value;
      if (oldestKey === undefined) break;
      entries.delete(oldestKey);
    }
    entries.set(key, {
      value: structuredClone(value),
      expiresAt: now + ttl * 1000,
    });
  }

  function clear() {
    const cleared = entries.size;
    entries.clear();
    return { cleared };
  }

  function stats() {
    pruneExpired(Date.now());
    return {
      size: entries.size,
      maxEntries: cap,
      hits,
      misses,
    };
  }

  return { get, set, clear, stats };
}
