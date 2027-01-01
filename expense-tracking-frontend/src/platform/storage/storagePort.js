export const createLocalStorageAdapter = () => {
  const safe = () => typeof window !== "undefined" && window.localStorage;

  return Object.freeze({
    getItem: (key) => {
      if (!safe()) return null;
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    setItem: (key, value) => {
      if (!safe()) return;
      try {
        window.localStorage.setItem(key, value);
      } catch {
      }
    },
    removeItem: (key) => {
      if (!safe()) return;
      try {
        window.localStorage.removeItem(key);
      } catch {
      }
    },
  });
};

export const createMemoryStorageAdapter = () => {
  const map = new Map();
  return Object.freeze({
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
  });
};
