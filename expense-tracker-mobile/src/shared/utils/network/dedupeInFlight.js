const inFlightRequests = new Map();

export function dedupeInFlight(key, start) {
  if (!inFlightRequests.has(key)) {
    const request = Promise.resolve()
      .then(start)
      .finally(() => inFlightRequests.delete(key));
    inFlightRequests.set(key, request);
  }
  return inFlightRequests.get(key);
}
