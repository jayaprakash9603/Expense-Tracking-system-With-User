import { useEffect, useState } from "react";

export const FLOW_VIEW_MODES = ["chart", "details"];
const DEFAULT_FLOW_VIEW_MODE = "chart";

/**
 * Chart / Details switch for flow pages. The choice is remembered per page
 * (via `storagePrefix`) so returning to a page keeps the last view.
 */
export function useFlowViewMode(storagePrefix) {
  const storageKey = `${storagePrefix}:viewMode`;

  const [mode, setMode] = useState(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (FLOW_VIEW_MODES.includes(stored)) return stored;
    } catch {
      /* ignore */
    }
    return DEFAULT_FLOW_VIEW_MODE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, mode);
    } catch {
      /* ignore */
    }
  }, [mode, storageKey]);

  return [mode, setMode];
}

export default useFlowViewMode;
