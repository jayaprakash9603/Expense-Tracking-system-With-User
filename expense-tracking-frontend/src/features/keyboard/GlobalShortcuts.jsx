import { useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useKeyboardShortcuts } from "./KeyboardShortcutProvider";
import { DEFAULT_SHORTCUTS } from "./shortcutDefinitions";
import { toggleTheme } from "../../Redux/Theme/theme.actions";
import { useMasking } from "../../hooks/useMasking";
import {
  FEATURE_KEYS,
  SHORTCUT_FEATURE_MAP,
  isFeatureEnabledInState,
} from "../../config/featureCatalog";

export function GlobalShortcuts() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { registerShortcut, unregisterShortcut } = useKeyboardShortcuts();
  const { toggleMasking } = useMasking();

  const user = useSelector((state) => state.auth?.user);
  const featureFlags = useSelector((state) => state.featureFlags);
  const isAdmin = user?.role === "ADMIN";
  const shortcutsModuleEnabled = isFeatureEnabledInState(
    featureFlags,
    FEATURE_KEYS.KEYBOARD_SHORTCUTS,
  );

  const navigationActions = useCallback(
    () => ({
      GO_DASHBOARD: () => navigate("/dashboard"),
      GO_EXPENSES: () => navigate("/expenses"),
      GO_BUDGETS: () => navigate("/budget"),
      GO_BILLS: () => navigate("/bill"),
      GO_CATEGORIES: () => navigate("/category-flow"),
      GO_PAYMENTS: () => navigate("/payment-method"),
      GO_FRIENDS: () => navigate("/friends"),
      GO_REPORTS: () => navigate("/reports"),
      GO_CALENDAR: () => navigate("/calendar-view"),
      GO_SETTINGS: () => navigate("/settings"),
      GO_PROFILE: () => navigate("/profile"),
      GO_ADMIN: () => isAdmin && navigate("/admin/dashboard"),
    }),
    [navigate, isAdmin],
  );

  const creationActions = useCallback(
    () => ({
      NEW_EXPENSE: () => navigate("/expenses/create"),
      NEW_BUDGET: () => navigate("/budget/create"),
      NEW_BILL: () => navigate("/bill/create"),
      NEW_CATEGORY: () => navigate("/category-flow/create"),
      NEW_PAYMENT_METHOD: () => navigate("/payment-method/create"),
    }),
    [navigate],
  );

  const generalActions = useCallback(
    () => ({
      TOGGLE_THEME: () => dispatch(toggleTheme()),
      TOGGLE_MASKING: () => toggleMasking(),
      REFRESH_DATA: () => {

        window.dispatchEvent(new CustomEvent("app:refresh"));
      },
    }),
    [dispatch, toggleMasking],
  );

  useEffect(() => {
    if (!shortcutsModuleEnabled) {
      return undefined;
    }

    const navActions = navigationActions();
    const createActions = creationActions();
    const genActions = generalActions();

    const allActions = {
      ...navActions,
      ...createActions,
      ...genActions,
    };

    const registeredIds = [];

    Object.entries(allActions).forEach(([actionId, action]) => {
      const shortcutDef = DEFAULT_SHORTCUTS[actionId];
      if (!shortcutDef) return;

      if (shortcutDef.requiresRole === "ADMIN" && !isAdmin) return;

      const featureKey = SHORTCUT_FEATURE_MAP[actionId];
      if (
        featureKey &&
        !isFeatureEnabledInState(featureFlags, featureKey)
      ) {
        return;
      }

      const result = registerShortcut({
        ...shortcutDef,
        action,
      });

      if (result.success) {
        registeredIds.push(actionId);
      }
    });

    return () => {
      registeredIds.forEach((id) => unregisterShortcut(id));
    };
  }, [
    registerShortcut,
    unregisterShortcut,
    navigationActions,
    creationActions,
    generalActions,
    isAdmin,
    shortcutsModuleEnabled,
    featureFlags,
  ]);

  return null;
}

export default GlobalShortcuts;
