const DEFAULT_MAX_ENTRIES = 50;

export function createRequestCache(maxEntries = DEFAULT_MAX_ENTRIES) {
  const entries = new Map();

  return {
    has: (key) => entries.has(key),
    get: (key) => entries.get(key),
    set: (key, value) => {
      entries.delete(key);
      entries.set(key, value);
      if (entries.size > maxEntries) {
        entries.delete(entries.keys().next().value);
      }
    },
    clear: () => entries.clear(),
  };
}

export function buildRequestCacheKey(scope, params) {
  return `${scope}:${JSON.stringify(params ?? {})}`;
}
