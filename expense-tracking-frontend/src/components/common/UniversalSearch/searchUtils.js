class SearchIndex {
  constructor() {
    this.index = new Map();
    this.cache = new Map();
    this.maxCacheSize = 100;
  }

  addItems(items, fields = ["title", "subtitle"]) {
    items.forEach((item) => {
      const searchableText = this._extractSearchableText(item, fields);
      const tokens = this._tokenize(searchableText);

      tokens.forEach((token) => {
        if (!this.index.has(token)) {
          this.index.set(token, new Set());
        }
        this.index.get(token).add(item.id);
      });
    });
  }

  _extractSearchableText(item, fields) {
    return fields
      .map((field) => {
        if (field === "keywords" && Array.isArray(item.keywords)) {
          return item.keywords.join(" ");
        }
        return item[field] || "";
      })
      .join(" ")
      .toLowerCase();
  }

  _tokenize(text) {
    return text
      .toLowerCase()
      .split(/\s+/)
      .filter((token) => token.length >= 2)
      .flatMap((token) => {

        const prefixes = [];
        for (let i = 2; i <= token.length; i++) {
          prefixes.push(token.slice(0, i));
        }
        return prefixes;
      });
  }

  search(query) {
    const cacheKey = query.toLowerCase();
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const tokens = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) return new Set();

    let results = null;
    tokens.forEach((token) => {
      const matchingIds = new Set();
      this.index.forEach((ids, indexedToken) => {
        if (indexedToken.includes(token)) {
          ids.forEach((id) => matchingIds.add(id));
        }
      });

      if (results === null) {
        results = matchingIds;
      } else {

        results = new Set([...results].filter((id) => matchingIds.has(id)));
      }
    });

    if (this.cache.size >= this.maxCacheSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(cacheKey, results || new Set());

    return results || new Set();
  }

  clear() {
    this.index.clear();
    this.cache.clear();
  }
}

function levenshteinDistance(str1, str2) {
  const m = str1.length;
  const n = str2.length;

  const dp = Array(n + 1)
    .fill(0)
    .map((_, i) => i);

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;

    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (str1[i - 1] === str2[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }

  return dp[n];
}

export function isFuzzyMatch(str1, str2, threshold = 2) {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();

  if (s1 === s2) return true;

  if (s1.includes(s2) || s2.includes(s1)) return true;

  if (s2.length <= 3) return s1.startsWith(s2);

  const distance = levenshteinDistance(s1, s2);
  return distance <= threshold;
}

export function createDebouncer(delay = 300) {
  let timeoutId = null;
  let lastCallTime = 0;

  return {

    debounce(fn, leading = false) {
      const now = Date.now();

      if (leading && now - lastCallTime > delay) {
        lastCallTime = now;
        fn();
        return;
      }

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        lastCallTime = Date.now();
        fn();
        timeoutId = null;
      }, delay);
    },

    cancel() {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    },
  };
}

export function calculateRelevanceScore(item, query) {
  const queryLower = query.toLowerCase();
  let score = 0;

  const title = (item.title || "").toLowerCase();
  if (title === queryLower) {
    score += 100;
  } else if (title.startsWith(queryLower)) {
    score += 80;
  } else if (title.includes(queryLower)) {
    score += 60;
  }

  const subtitle = (item.subtitle || "").toLowerCase();
  if (subtitle.includes(queryLower)) {
    score += 30;
  }

  if (Array.isArray(item.keywords)) {
    const matchedKeywords = item.keywords.filter((kw) =>
      kw.toLowerCase().includes(queryLower),
    );
    score += matchedKeywords.length * 20;
  }

  if (item.priority) {
    score += (10 - item.priority) * 5;
  }

  const sectionPriority = {
    actions: 50,
    expenses: 40,
    budgets: 35,
    categories: 30,
    bills: 25,
    payment_methods: 20,
    friends: 15,
    reports: 10,
    settings: 5,
    notifications: 5,
  };
  score += sectionPriority[item.section] || 0;

  return score;
}

export function sortByRelevance(results, query) {
  return [...results].sort((a, b) => {
    const scoreA = calculateRelevanceScore(a, query);
    const scoreB = calculateRelevanceScore(b, query);
    return scoreB - scoreA;
  });
}

export function findMatchPositions(text, query) {
  if (!text || !query) return [];

  const positions = [];
  const textLower = text.toLowerCase();
  const queryLower = query.toLowerCase();

  let index = 0;
  while ((index = textLower.indexOf(queryLower, index)) !== -1) {
    positions.push({
      start: index,
      end: index + query.length,
    });
    index += query.length;
  }

  return positions;
}

export function memoize(fn, maxSize = 50) {
  const cache = new Map();

  return function (...args) {
    const key = JSON.stringify(args);

    if (cache.has(key)) {

      const value = cache.get(key);
      cache.delete(key);
      cache.set(key, value);
      return value;
    }

    const result = fn.apply(this, args);

    if (cache.size >= maxSize) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }

    cache.set(key, result);
    return result;
  };
}

export async function processBatched(
  items,
  processor,
  batchSize = 100,
  delay = 0,
) {
  const results = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = batch.map(processor);
    results.push(...batchResults);

    if (delay > 0 && i + batchSize < items.length) {
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  return results;
}

let globalSearchIndex = null;

export function getSearchIndex() {
  if (!globalSearchIndex) {
    globalSearchIndex = new SearchIndex();
  }
  return globalSearchIndex;
}

export function resetSearchIndex() {
  if (globalSearchIndex) {
    globalSearchIndex.clear();
  }
  globalSearchIndex = new SearchIndex();
  return globalSearchIndex;
}

export { SearchIndex };

export default {
  SearchIndex,
  getSearchIndex,
  resetSearchIndex,
  isFuzzyMatch,
  createDebouncer,
  calculateRelevanceScore,
  sortByRelevance,
  findMatchPositions,
  memoize,
  processBatched,
};
