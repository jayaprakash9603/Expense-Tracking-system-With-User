import { useCallback, useEffect, useState } from "react";

export function useResendCountdown(durationSeconds) {
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timerId = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearTimeout(timerId);
  }, [secondsLeft]);

  const restart = useCallback(() => setSecondsLeft(durationSeconds), [durationSeconds]);

  return { secondsLeft, isExpired: secondsLeft <= 0, restart };
}
