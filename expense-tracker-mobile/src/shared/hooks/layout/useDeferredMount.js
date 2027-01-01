import { useEffect, useState } from "react";

export function useDeferredMount(frames = 1) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let elapsed = 0;
    let handle = 0;
    const tick = () => {
      elapsed += 1;
      if (elapsed >= frames) {
        setMounted(true);
        return;
      }
      handle = requestAnimationFrame(tick);
    };
    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }, [frames]);

  return mounted;
}

export default useDeferredMount;
