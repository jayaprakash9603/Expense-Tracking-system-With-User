export const assertRealtimePort = (candidate) => {
  if (
    !candidate ||
    typeof candidate.connect !== "function" ||
    typeof candidate.subscribe !== "function" ||
    typeof candidate.publish !== "function"
  ) {
    throw new Error("RealtimePort must implement connect/subscribe/publish");
  }
  return true;
};
