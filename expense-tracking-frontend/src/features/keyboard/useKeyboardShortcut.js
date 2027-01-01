import { useEffect, useCallback, useRef } from "react";
import { useKeyboardShortcuts } from "./KeyboardShortcutProvider";

export function useKeyboardShortcut(config) {
  const { registerShortcut, unregisterShortcut } = useKeyboardShortcuts();
  const registeredRef = useRef(false);
  const configRef = useRef(config);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    if (!config?.id || !config?.action) return;

    const result = registerShortcut({
      ...config,
      action: () => configRef.current.action?.(),
    });

    if (result.success) {
      registeredRef.current = true;
    }

    return () => {
      if (registeredRef.current) {
        unregisterShortcut(config.id);
        registeredRef.current = false;
      }
    };
  }, [config?.id, registerShortcut, unregisterShortcut]);
}

export function useMultipleShortcuts(shortcuts) {
  const { registerShortcut, unregisterShortcut } = useKeyboardShortcuts();
  const registeredIdsRef = useRef([]);

  useEffect(() => {
    if (!shortcuts || !Array.isArray(shortcuts)) return;

    const registeredIds = [];
    shortcuts.forEach((config) => {
      if (config?.id && config?.action) {
        const result = registerShortcut(config);
        if (result.success) {
          registeredIds.push(config.id);
        }
      }
    });

    registeredIdsRef.current = registeredIds;

    return () => {
      registeredIdsRef.current.forEach((id) => {
        unregisterShortcut(id);
      });
      registeredIdsRef.current = [];
    };
  }, [shortcuts, registerShortcut, unregisterShortcut]);
}

export function useShortcutScope(scope) {
  const { updateScope } = useKeyboardShortcuts();
  const previousScopeRef = useRef(null);

  useEffect(() => {
    if (!scope) return;

    previousScopeRef.current = scope;

    updateScope(scope);

    return () => {
      updateScope("GLOBAL");
    };
  }, [scope, updateScope]);
}

export function useActionTracking(actionId, source = "click") {
  const { trackAction } = useKeyboardShortcuts();

  const track = useCallback(() => {
    if (actionId) {
      trackAction(actionId, source);
    }
  }, [actionId, source, trackAction]);

  return track;
}

export function useTrackedAction(actionId, handler) {
  const track = useActionTracking(actionId, "click");

  const trackedHandler = useCallback(
    (...args) => {
      track();
      return handler?.(...args);
    },
    [track, handler]
  );

  return trackedHandler;
}

export function useShortcutHint(actionId) {
  const { getAllShortcuts } = useKeyboardShortcuts();

  const shortcuts = getAllShortcuts();
  const shortcut = shortcuts.find((s) => s.id === actionId);

  if (!shortcut) {
    return { keys: null, formatted: null };
  }

  const formatted = formatShortcutKeys(shortcut.keys);

  return {
    keys: shortcut.keys,
    formatted,
  };
}

export function formatShortcutKeys(keys) {
  if (!keys) return "";

  const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;

  const keyMap = {
    mod: isMac ? "⌘" : "Ctrl",
    alt: isMac ? "⌥" : "Alt",
    shift: isMac ? "⇧" : "Shift",
    enter: "↵",
    escape: "Esc",
    backspace: "⌫",
    delete: "Del",
    arrowup: "↑",
    arrowdown: "↓",
    arrowleft: "←",
    arrowright: "→",
    space: "Space",
    tab: "Tab",
  };

  return keys
    .split("+")
    .map((key) => {
      const mapped = keyMap[key.toLowerCase()];
      if (mapped) return mapped;
      return key.toUpperCase();
    })
    .join(isMac ? "" : "+");
}

export function useIsShortcutActive(actionId) {
  const { getAllShortcuts, activeScope } = useKeyboardShortcuts();

  const shortcuts = getAllShortcuts();
  const shortcut = shortcuts.find((s) => s.id === actionId);

  if (!shortcut) return false;

  const SCOPE_PRIORITY = { GLOBAL: 0, COMPONENT: 1, PAGE: 2, MODAL: 3 };
  const shortcutPriority = SCOPE_PRIORITY[shortcut.scope] || 0;
  const activePriority = SCOPE_PRIORITY[activeScope] || 0;

  return shortcutPriority <= activePriority || shortcut.globalOverride;
}

export default useKeyboardShortcut;
