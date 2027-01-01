import { useState, useEffect } from "react";

const STORAGE_KEY = "bills:listViewMode";

export function useBillListViewMode() {
  const [mode, setMode] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "overview" || stored === "analytics") return stored;
    } catch {
    }
    return "analytics";
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
    }

  }, [mode]);

  return [mode, setMode];
}
