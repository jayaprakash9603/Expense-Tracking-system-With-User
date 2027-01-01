export {
  KeyboardShortcutProvider,
  useKeyboardShortcuts,
  SCOPE_PRIORITY,
} from "./KeyboardShortcutProvider";

export { ShortcutRegistry } from "./ShortcutRegistry";

export {
  useKeyboardShortcut,
  useMultipleShortcuts,
  useShortcutScope,
  useActionTracking,
  useTrackedAction,
  useShortcutHint,
  useIsShortcutActive,
  formatShortcutKeys,
} from "./useKeyboardShortcut";

export {
  useComponentShortcuts,
  useTableShortcuts,
  useFormShortcuts,
  useModalShortcuts,
} from "./useComponentShortcuts";

export {
  useShortcutRecommendations,
  ShortcutRecommendationToast,
} from "./useShortcutRecommendations";

export { ShortcutGuideModal } from "./ShortcutGuideModal";
export {
  ShortcutHint,
  ShortcutBadge,
  WithShortcutTooltip,
} from "./ShortcutHint";
export { GlobalShortcuts } from "./GlobalShortcuts";
export { RecommendationToast } from "./RecommendationToast";
export { AltKeyOverlay } from "./AltKeyOverlay";

export {
  DEFAULT_SHORTCUTS,
  RESERVED_SHORTCUTS,
  SHORTCUT_CATEGORIES,
  SHORTCUT_PRIORITY,
  getAllDefaultShortcuts,
  getShortcutsByCategory,
  getShortcutById,
  isReserved,
} from "./shortcutDefinitions";
