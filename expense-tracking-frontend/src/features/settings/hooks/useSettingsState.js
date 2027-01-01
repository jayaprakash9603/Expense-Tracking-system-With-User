import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { updateUserSettings } from "../../../Redux/UserSettings/userSettings.action";

export const useSettingsState = (userSettings, showSnackbar) => {
  const dispatch = useDispatch();

  const [settingsState, setSettingsState] = useState({

    emailNotifications: true,
    budgetAlerts: true,
    weeklyReports: false,
    pushNotifications: true,
    friendRequests: true,

    language: "en",
    currency: "INR",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "12h",

    profileVisibility: "PUBLIC",
    sessionTimeout: true,
    maskSensitiveData: false,
    twoFactorEnabled: false,

    fontSize: "medium",
    compactMode: false,
    animations: true,
    highContrast: false,

    autoBackup: true,
    backupFrequency: "weekly",
    cloudSync: true,

    autoCategorize: true,
    smartBudgeting: true,
    scheduledReports: "weekly",
    expenseReminders: true,
    predictiveAnalytics: false,

    screenReader: false,
    keyboardShortcuts: false,
    showShortcutIndicators: false,
    reduceMotion: false,
    focusIndicators: false,

    exportDirectoryPath: "",
  });

  useEffect(() => {
    if (userSettings) {
      setSettingsState({

        emailNotifications: userSettings.emailNotifications ?? true,
        budgetAlerts: userSettings.budgetAlerts ?? true,
        weeklyReports: userSettings.weeklyReports ?? false,
        pushNotifications: userSettings.pushNotifications ?? true,
        friendRequests: userSettings.friendRequestNotifications ?? true,

        language: userSettings.language ?? "en",
        currency: userSettings.currency ?? "INR",
        dateFormat: userSettings.dateFormat ?? "DD/MM/YYYY",
        timeFormat: userSettings.timeFormat ?? "12h",

        profileVisibility: userSettings.profileVisibility ?? "PUBLIC",
        sessionTimeout: userSettings.sessionTimeout ?? true,
        maskSensitiveData: userSettings.maskSensitiveData ?? false,
        twoFactorEnabled: userSettings.twoFactorEnabled ?? false,

        fontSize: userSettings.fontSize ?? "medium",
        compactMode: userSettings.compactMode ?? false,
        animations: userSettings.animations ?? true,
        highContrast: userSettings.highContrast ?? false,

        autoBackup: userSettings.autoBackup ?? true,
        backupFrequency: userSettings.backupFrequency ?? "weekly",
        cloudSync: userSettings.cloudSync ?? true,

        autoCategorize: userSettings.autoCategorize ?? true,
        smartBudgeting: userSettings.smartBudgeting ?? true,
        scheduledReports: userSettings.scheduledReports ?? "weekly",
        expenseReminders: userSettings.expenseReminders ?? true,
        predictiveAnalytics: userSettings.predictiveAnalytics ?? false,

        screenReader: userSettings.screenReader ?? false,
        keyboardShortcuts: userSettings.keyboardShortcuts ?? false,
        showShortcutIndicators: userSettings.showShortcutIndicators ?? false,
        reduceMotion: userSettings.reduceMotion ?? false,
        focusIndicators: userSettings.focusIndicators ?? false,

        exportDirectoryPath: userSettings.exportDirectoryPath ?? "",
      });
    }
  }, [userSettings]);

  const updateSetting = useCallback(
    async (key, value, successMessage) => {
      let previousValue;
      try {
        setSettingsState((prev) => {
          previousValue = prev[key];
          return { ...prev, [key]: value };
        });
        await dispatch(
          updateUserSettings({ [key]: value }, { [key]: previousValue }),
        );
        if (successMessage) {
          showSnackbar(successMessage, "success");
        }
      } catch (error) {
        showSnackbar("Failed to update settings", "error");
        console.error("Error updating settings:", error);

        setSettingsState((prev) => ({ ...prev, [key]: previousValue }));
      }
    },
    [dispatch, showSnackbar],
  );

  return {
    settingsState,
    setSettingsState,
    updateSetting,
  };
};
