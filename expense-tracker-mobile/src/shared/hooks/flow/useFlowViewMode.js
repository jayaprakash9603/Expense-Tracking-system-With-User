import { useEffect, useState } from "react";

export const FLOW_VIEW_MODES = ["chart", "details"];
const DEFAULT_FLOW_VIEW_MODE = "chart";

export function useFlowViewMode(storagePrefix) {
  const storageKey = `${storagePrefix}:viewMode`;

  const [mode, setMode] = useState(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (FLOW_VIEW_MODES.includes(stored)) return stored;
    } catch {
    }
    return DEFAULT_FLOW_VIEW_MODE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, mode);
    } catch {
    }
  }, [mode, storageKey]);

  return [mode, setMode];
}

export default useFlowViewMode;
