import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useMemo,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { ShortcutRegistry } from "./ShortcutRegistry";
import { DEFAULT_SHORTCUTS, RESERVED_SHORTCUTS } from "./shortcutDefinitions";
import {
  FEATURE_KEYS,
  isFeatureEnabledInState,
} from "../../config/featureCatalog";
import "./keyboard.css";

export const SCOPE_PRIORITY = {
  GLOBAL: 0,
  COMPONENT: 1,
  PAGE: 2,
  MODAL: 3,
};

const KeyboardShortcutContext = createContext(null);

export function useKeyboardShortcuts() {
  const context = useContext(KeyboardShortcutContext);
  if (!context) {
    throw new Error(
      "useKeyboardShortcuts must be used within a KeyboardShortcutProvider"
    );
  }
  return context;
}

export function KeyboardShortcutProvider({ children }) {

  const userSettings = useSelector((state) => state.userSettings?.settings);
  const featureFlags = useSelector((state) => state.featureFlags);
  const keyboardShortcutsEnabled =
    (userSettings?.keyboardShortcuts ?? false) &&
    isFeatureEnabledInState(featureFlags, FEATURE_KEYS.KEYBOARD_SHORTCUTS);

  const registryRef = useRef(new ShortcutRegistry());

  const [activeScope, setActiveScope] = useState("GLOBAL");

  const sequenceRef = useRef([]);
  const sequenceTimeoutRef = useRef(null);
  const SEQUENCE_TIMEOUT = 500;

  const longPressRef = useRef({});
  const LONG_PRESS_DURATION = 500;

  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  const behaviorRef = useRef({
    actionCounts: {},
    lastActions: [],
    sessionStart: Date.now(),
  });

  const shouldIgnoreEvent = useCallback((event) => {
    const target = event.target;
    const tagName = target.tagName?.toLowerCase();

    if (
      tagName === "input" ||
      tagName === "textarea" ||
      tagName === "select" ||
      target.isContentEditable
    ) {

      const isEscapeKey = event.key === "Escape";
      const isModifierCombo = event.ctrlKey || event.metaKey || event.altKey;

      if (!isEscapeKey && !isModifierCombo) {
        return true;
      }
    }

    return false;
  }, []);

  const normalizeKeyEvent = useCallback((event) => {
    const modifiers = [];
    if (event.ctrlKey || event.metaKey) modifiers.push("mod");
    if (event.altKey) modifiers.push("alt");
    if (event.shiftKey) modifiers.push("shift");

    const key = event.key.toLowerCase();
    return [...modifiers, key].join("+");
  }, []);

  const isReservedShortcut = useCallback((keyCombo) => {
    return RESERVED_SHORTCUTS.some(
      (reserved) => reserved.toLowerCase() === keyCombo.toLowerCase()
    );
  }, []);

  const trackAction = useCallback((actionId, source = "shortcut") => {
    const behavior = behaviorRef.current;

    behavior.actionCounts[actionId] = (behavior.actionCounts[actionId] || 0) + 1;

    behavior.lastActions.unshift({
      actionId,
      timestamp: Date.now(),
      source,
    });
    if (behavior.lastActions.length > 50) {
      behavior.lastActions.pop();
    }

    if (behavior.lastActions.length % 10 === 0) {
      try {
        localStorage.setItem(
          "shortcut_behavior",
          JSON.stringify({
            actionCounts: behavior.actionCounts,
            lastActions: behavior.lastActions.slice(0, 20),
          })
        );
      } catch (e) {
        console.warn("Failed to persist shortcut behavior:", e);
      }
    }
  }, []);

  const findMatchingShortcut = useCallback(
    (keyCombo, sequence = []) => {
      const registry = registryRef.current;
      const allShortcuts = registry.getAllShortcuts();

      const fullSequence = [...sequence, keyCombo].join(" ");

      const matches = allShortcuts.filter((shortcut) => {

        const shortcutKeys = shortcut.keys.toLowerCase();

        if (shortcutKeys.includes(" ")) {
          return shortcutKeys === fullSequence;
        }

        if (shortcutKeys === keyCombo) {

          const shortcutScopePriority = SCOPE_PRIORITY[shortcut.scope] || 0;
          const activeScopePriority = SCOPE_PRIORITY[activeScope] || 0;

          return (
            shortcutScopePriority <= activeScopePriority ||
            shortcut.globalOverride
          );
        }

        return false;
      });

      if (matches.length === 0) return null;

      matches.sort(
        (a, b) =>
          (SCOPE_PRIORITY[b.scope] || 0) - (SCOPE_PRIORITY[a.scope] || 0)
      );

      return matches[0];
    },
    [activeScope]
  );

  const handleKeyDown = useCallback(
    (event) => {

      if (!keyboardShortcutsEnabled) return;

      if (shouldIgnoreEvent(event)) return;

      const keyCombo = normalizeKeyEvent(event);

      if (keyCombo === "mod+/" || keyCombo === "mod+?") {
        event.preventDefault();
        setIsHelpModalOpen((prev) => !prev);
        return;
      }

      if (isReservedShortcut(keyCombo)) return;

      if (sequenceTimeoutRef.current) {
        clearTimeout(sequenceTimeoutRef.current);
      }

      const shortcut = findMatchingShortcut(keyCombo, sequenceRef.current);

      if (shortcut) {
        event.preventDefault();

        if (shortcut.action && typeof shortcut.action === "function") {
          shortcut.action();
          trackAction(shortcut.id, "shortcut");
        }

        sequenceRef.current = [];
      } else {

        sequenceRef.current.push(keyCombo);

        sequenceTimeoutRef.current = setTimeout(() => {
          sequenceRef.current = [];
        }, SEQUENCE_TIMEOUT);
      }
    },
    [
      keyboardShortcutsEnabled,
      shouldIgnoreEvent,
      normalizeKeyEvent,
      isReservedShortcut,
      findMatchingShortcut,
      trackAction,
    ]
  );

  const handleKeyUp = useCallback((event) => {
    const keyCombo = event.key.toLowerCase();
    if (longPressRef.current[keyCombo]) {
      clearTimeout(longPressRef.current[keyCombo]);
      delete longPressRef.current[keyCombo];
    }
  }, []);

  useEffect(() => {
    if (!keyboardShortcutsEnabled) return;

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [keyboardShortcutsEnabled, handleKeyDown, handleKeyUp]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("shortcut_behavior");
      if (stored) {
        const parsed = JSON.parse(stored);
        behaviorRef.current.actionCounts = parsed.actionCounts || {};
        behaviorRef.current.lastActions = parsed.lastActions || [];
      }
    } catch (e) {
      console.warn("Failed to load shortcut behavior:", e);
    }
  }, []);

  const registerShortcut = useCallback(
    (shortcutConfig) => {
      const registry = registryRef.current;
      return registry.register(shortcutConfig);
    },
    []
  );

  const unregisterShortcut = useCallback((shortcutId) => {
    const registry = registryRef.current;
    registry.unregister(shortcutId);
  }, []);

  const updateScope = useCallback((scope) => {
    setActiveScope(scope);
  }, []);

  const getAllShortcuts = useCallback(() => {
    return registryRef.current.getAllShortcuts();
  }, []);

  const getShortcutsByCategory = useCallback(() => {
    const shortcuts = registryRef.current.getAllShortcuts();
    const grouped = {};

    shortcuts.forEach((shortcut) => {
      const category = shortcut.category || "General";
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(shortcut);
    });

    return grouped;
  }, []);

  const getBehaviorData = useCallback(() => {
    return { ...behaviorRef.current };
  }, []);

  const executeAction = useCallback(
    (actionId) => {
      const shortcuts = registryRef.current.getAllShortcuts();
      const shortcut = shortcuts.find((s) => s.id === actionId);

      if (shortcut?.action && typeof shortcut.action === "function") {
        shortcut.action();
        trackAction(actionId, "ui");
        return true;
      }

      return false;
    },
    [trackAction]
  );

  const contextValue = useMemo(
    () => ({

      registerShortcut,
      unregisterShortcut,

      activeScope,
      updateScope,

      getAllShortcuts,
      getShortcutsByCategory,

      getBehaviorData,
      trackAction,

      executeAction,

      isHelpModalOpen,
      openHelpModal: () => setIsHelpModalOpen(true),
      closeHelpModal: () => setIsHelpModalOpen(false),

      isEnabled: keyboardShortcutsEnabled,
    }),
    [
      registerShortcut,
      unregisterShortcut,
      activeScope,
      updateScope,
      getAllShortcuts,
      getShortcutsByCategory,
      getBehaviorData,
      trackAction,
      executeAction,
      isHelpModalOpen,
      keyboardShortcutsEnabled,
    ]
  );

  return (
    <KeyboardShortcutContext.Provider value={contextValue}>
      {children}
    </KeyboardShortcutContext.Provider>
  );
}

export default KeyboardShortcutProvider;
