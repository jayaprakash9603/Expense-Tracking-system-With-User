import { useEffect, useCallback, useRef, useMemo } from "react";
import { useKeyboardShortcuts } from "./KeyboardShortcutProvider";
import { ShortcutHint as ShortcutHintComponent } from "./ShortcutHint";

export function useComponentShortcuts(
  componentId,
  scope = "COMPONENT",
  category = "General",
) {
  const { registerShortcut, unregisterShortcut, trackAction } =
    useKeyboardShortcuts();
  const registeredIdsRef = useRef([]);
  const actionsRef = useRef({});

  const registerAction = useCallback(
    (actionName, keys, action, description, options = {}) => {
      const fullId = `${componentId}_${actionName}`;

      actionsRef.current[fullId] = action;

      if (registeredIdsRef.current.includes(fullId)) {
        return fullId;
      }

      const result = registerShortcut({
        id: fullId,
        keys,
        description,
        category,
        scope,
        action: () => {
          const fn = actionsRef.current[fullId];
          if (fn && typeof fn === "function") {
            fn();
            trackAction(fullId, "shortcut");
          }
        },
        ...options,
      });

      if (result.success) {
        registeredIdsRef.current.push(fullId);
      }

      return fullId;
    },
    [componentId, scope, category, registerShortcut, trackAction],
  );

  const unregisterAction = useCallback(
    (actionName) => {
      const fullId = `${componentId}_${actionName}`;
      unregisterShortcut(fullId);

      const idx = registeredIdsRef.current.indexOf(fullId);
      if (idx !== -1) {
        registeredIdsRef.current.splice(idx, 1);
      }

      delete actionsRef.current[fullId];
    },
    [componentId, unregisterShortcut],
  );

  useEffect(() => {
    return () => {
      registeredIdsRef.current.forEach((id) => {
        unregisterShortcut(id);
      });
      registeredIdsRef.current = [];
      actionsRef.current = {};
    };
  }, [unregisterShortcut]);

  const ComponentShortcutHint = useMemo(() => {
    return function ShortcutHint({ actionName, ...props }) {
      const fullId = `${componentId}_${actionName}`;
      return <ShortcutHintComponent actionId={fullId} {...props} />;
    };
  }, [componentId]);

  return {
    registerAction,
    unregisterAction,
    ShortcutHint: ComponentShortcutHint,
    componentId,
  };
}

export function useTableShortcuts(componentId, options = {}) {
  const {
    items = [],
    selectedIndex = 0,
    onSelect,
    onNavigate,
    onDelete,
    onEdit,
    onSelectAll,
    multiSelect = false,
  } = options;

  const { registerAction, ShortcutHint } = useComponentShortcuts(
    componentId,
    "COMPONENT",
    "Table Navigation",
  );

  useEffect(() => {

    registerAction(
      "NAV_DOWN",
      "j",
      () => {
        if (onNavigate && selectedIndex < items.length - 1) {
          onNavigate(selectedIndex + 1);
        }
      },
      "Move to next item",
    );

    registerAction(
      "NAV_UP",
      "k",
      () => {
        if (onNavigate && selectedIndex > 0) {
          onNavigate(selectedIndex - 1);
        }
      },
      "Move to previous item",
    );

    registerAction(
      "SELECT",
      "enter",
      () => {
        if (onSelect && items[selectedIndex]) {
          onSelect(items[selectedIndex], selectedIndex);
        }
      },
      "Select item",
    );

    if (multiSelect) {
      registerAction(
        "TOGGLE_SELECT",
        "x",
        () => {
          if (onSelect && items[selectedIndex]) {
            onSelect(items[selectedIndex], selectedIndex, true);
          }
        },
        "Toggle selection",
      );

      if (onSelectAll) {
        registerAction(
          "SELECT_ALL",
          "mod+shift+a",
          () => {
            onSelectAll();
          },
          "Select all items",
        );
      }
    }

    if (onEdit) {
      registerAction(
        "EDIT",
        "e",
        () => {
          if (items[selectedIndex]) {
            onEdit(items[selectedIndex], selectedIndex);
          }
        },
        "Edit item",
      );
    }

    if (onDelete) {
      registerAction(
        "DELETE",
        "mod+backspace",
        () => {
          if (items[selectedIndex]) {
            onDelete(items[selectedIndex], selectedIndex);
          }
        },
        "Delete item",
        { destructive: true },
      );
    }

    registerAction(
      "GO_FIRST",
      "g g",
      () => {
        if (onNavigate && items.length > 0) {
          onNavigate(0);
        }
      },
      "Go to first item",
    );

    registerAction(
      "GO_LAST",
      "shift+g",
      () => {
        if (onNavigate && items.length > 0) {
          onNavigate(items.length - 1);
        }
      },
      "Go to last item",
    );
  }, [
    registerAction,
    items,
    selectedIndex,
    onSelect,
    onNavigate,
    onDelete,
    onEdit,
    onSelectAll,
    multiSelect,
  ]);

  return { ShortcutHint };
}

export function useFormShortcuts(componentId, options = {}) {
  const { onSubmit, onCancel, onReset } = options;

  const { registerAction, ShortcutHint } = useComponentShortcuts(
    componentId,
    "COMPONENT",
    "Forms",
  );

  useEffect(() => {

    if (onSubmit) {
      registerAction(
        "SUBMIT",
        "mod+enter",
        () => {
          onSubmit();
        },
        "Submit form",
        { globalOverride: true },
      );
    }

    if (onCancel) {
      registerAction(
        "CANCEL",
        "escape",
        () => {
          onCancel();
        },
        "Cancel",
      );
    }

    if (onReset) {
      registerAction(
        "RESET",
        "mod+shift+backspace",
        () => {
          onReset();
        },
        "Reset form",
      );
    }
  }, [registerAction, onSubmit, onCancel, onReset]);

  return { ShortcutHint };
}

export function useModalShortcuts(componentId, options = {}) {
  const { onClose, onConfirm, isOpen = true } = options;

  const { registerAction, unregisterAction, ShortcutHint } =
    useComponentShortcuts(componentId, "MODAL", "Modals & Dialogs");

  useEffect(() => {
    if (!isOpen) {

      unregisterAction("CLOSE");
      unregisterAction("CONFIRM");
      return;
    }

    if (onClose) {
      registerAction(
        "CLOSE",
        "escape",
        () => {
          onClose();
        },
        "Close modal",
        { globalOverride: true },
      );
    }

    if (onConfirm) {
      registerAction(
        "CONFIRM",
        "enter",
        () => {
          onConfirm();
        },
        "Confirm",
      );
    }
  }, [registerAction, unregisterAction, onClose, onConfirm, isOpen]);

  return { ShortcutHint };
}

export default useComponentShortcuts;
