const JWT_KEY = "jwt";

export const createTokenPort = (storage) => {
  const getToken = () => storage.getItem(JWT_KEY);
  const setToken = (token) => {
    if (token) {
      storage.setItem(JWT_KEY, token);
    } else {
      storage.removeItem(JWT_KEY);
    }
  };
  const clearToken = () => storage.removeItem(JWT_KEY);
  const hasToken = () => Boolean(getToken());

  return Object.freeze({
    getToken,
    setToken,
    clearToken,
    hasToken,
    key: JWT_KEY,
  });
};
