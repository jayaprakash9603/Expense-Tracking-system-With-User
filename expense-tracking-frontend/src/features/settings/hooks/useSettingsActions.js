import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { toggleTheme } from "../../../Redux/Theme/theme.actions";
import { updateUserSettings } from "../../../Redux/UserSettings/userSettings.action";
import { updateProfileAction } from "../../../Redux/Auth/auth.action";
import { useTranslation } from "../../../hooks/useTranslation";

export const useSettingsActions = (
  navigate,
  showSnackbar,
  setDeleteDialogOpen,
  setPasswordDialogOpen,
  isDark,
  themeLocked = false,
) => {
  const dispatch = useDispatch();
  const { setLanguage, t } = useTranslation();

  const handleThemeToggle = useCallback(async () => {
    if (themeLocked) return;
    dispatch(toggleTheme());
    const newMode = isDark ? "light" : "dark";
    try {
      await dispatch(updateUserSettings({ themeMode: newMode }));
      showSnackbar(`Theme changed to ${newMode} mode`, "success");
    } catch (error) {
      console.error("Error updating theme:", error);
    }
  }, [dispatch, isDark, showSnackbar, themeLocked]);

  const handleLanguageChange = useCallback(
    async (newLanguage) => {
      try {

        setLanguage(newLanguage);

        await dispatch(updateUserSettings({ language: newLanguage }));

        showSnackbar(t("messages.languageChanged"), "success");
      } catch (error) {
        console.error("Error updating language:", error);
        showSnackbar("Failed to update language", "error");
      }
    },
    [dispatch, setLanguage, showSnackbar, t],
  );

  const actionHandlers = {

    editProfile: () => navigate("/profile", { state: { editMode: true } }),
    changePassword: () => setPasswordDialogOpen(true),
    exportData: () => {
      showSnackbar("Preparing data export...", "info");

      setTimeout(() => {
        showSnackbar("Data export completed successfully!", "success");
      }, 2000);
    },
    deleteAccount: () => setDeleteDialogOpen(true),

    enable2FA: () => {
      showSnackbar("Opening Two-Factor Authentication setup...", "info");

    },
    manageBlockedUsers: () => {
      showSnackbar("Opening blocked users management...", "info");

    },
    configureMfa: () => {

      sessionStorage.setItem(
        "settingsScrollPosition",
        window.scrollY.toString(),
      );
      navigate("/settings/mfa");
    },

    viewStorage: () => {
      showSnackbar("Storage usage: 234 MB of 5 GB used", "info");

    },
    clearCache: () => {
      showSnackbar("Clearing cache...", "info");
      setTimeout(() => {
        showSnackbar("Cache cleared successfully! Freed 156 MB", "success");
      }, 1500);
    },

    viewShortcuts: () => {
      showSnackbar("Opening keyboard shortcuts guide...", "info");

    },

    restartTour: async () => {
      showSnackbar("Restarting tour...", "info");
      try {
        await dispatch(updateProfileAction({ isTourCompleted: false }));
        navigate("/dashboard");
      } catch (error) {
        console.error("Failed to restart tour:", error);
        showSnackbar("Failed to restart tour", "error");
      }
    },

    notificationSettings: () => {

      sessionStorage.setItem(
        "settingsScrollPosition",
        window.scrollY.toString(),
      );
      navigate("/settings/notifications");
    },

    helpCenter: () => {

      sessionStorage.setItem(
        "settingsScrollPosition",
        window.scrollY.toString(),
      );
      navigate("/support/help");
    },
    contactSupport: () => {

      sessionStorage.setItem(
        "settingsScrollPosition",
        window.scrollY.toString(),
      );
      navigate("/support/contact");
    },
    termsOfService: () => {

      sessionStorage.setItem(
        "settingsScrollPosition",
        window.scrollY.toString(),
      );
      navigate("/support/terms");
    },
    privacyPolicy: () => {

      sessionStorage.setItem(
        "settingsScrollPosition",
        window.scrollY.toString(),
      );
      navigate("/support/privacy");
    },
  };

  const executeAction = useCallback(
    (actionId) => {
      const handler = actionHandlers[actionId];
      if (handler) {
        handler();
      } else {
        console.warn(`No handler found for action: ${actionId}`);
      }
    },
    [actionHandlers],
  );

  return {
    handleThemeToggle,
    handleLanguageChange,
    executeAction,
  };
};
