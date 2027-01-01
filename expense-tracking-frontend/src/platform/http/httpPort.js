export const assertHttpPort = (candidate) => {
  if (!candidate || typeof candidate.request !== "function") {
    throw new Error("HttpPort must implement request()");
  }
  return true;
};

export const withAxiosCompat = (port) => {
  const call = (method, url, dataOrConfig, maybeConfig) => {
    const hasBody = method !== "GET" && method !== "DELETE" && method !== "HEAD";
    let data;
    let config;
    if (hasBody) {
      data = dataOrConfig;
      config = maybeConfig || {};
    } else {
      config = dataOrConfig || {};
    }
    return port.request({
      path: url,
      method,
      body: data,
      data,
      query: config.params,
      params: config.params,
      headers: config.headers,
      signal: config.signal,
      skipAuth: config.skipAuth,
      responseType: config.responseType,
      ...config,
    });
  };

  return Object.freeze({
    request: port.request.bind(port),
    get: (url, config) => call("GET", url, config),
    post: (url, data, config) => call("POST", url, data, config),
    put: (url, data, config) => call("PUT", url, data, config),
    patch: (url, data, config) => call("PATCH", url, data, config),
    delete: (url, config) => call("DELETE", url, config),
    defaults: port.defaults,
    interceptors: port.interceptors,
    _axios: port._axios,
  });
};
