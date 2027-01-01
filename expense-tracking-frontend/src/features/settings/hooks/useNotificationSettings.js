import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchNotificationPreferences,
  updateNotificationPreference,
  resetNotificationPreferences,
} from "../../../Redux/NotificationPreferences/notificationPreferences.action";
import {
  getDefaultNotificationPreferences,
  NOTIFICATION_SERVICES,
} from "../constants/notificationConfig";

export const useNotificationSettings = (showSnackbar) => {
  const dispatch = useDispatch();

  const { preferences, loading, updating, error } = useSelector(
    (state) => state.notificationPreferences,
  );

  const [localPreferences, setLocalPreferences] = useState(null);

  useEffect(() => {
    if (!preferences) {
      dispatch(fetchNotificationPreferences()).catch((err) => {
        showSnackbar("Failed to load notification preferences", "error");
      });
    }
  }, [dispatch, preferences, showSnackbar]);

  useEffect(() => {
    if (preferences) {
      setLocalPreferences(preferences);
    }
  }, [preferences]);

  const updateMasterToggle = useCallback(
    async (enabled) => {
      try {

        setLocalPreferences((prev) => ({ ...prev, masterEnabled: enabled }));

        await dispatch(
          updateNotificationPreference({ masterEnabled: enabled }),
        );

        showSnackbar(
          enabled ? "All notifications enabled" : "All notifications disabled",
          "success",
        );
      } catch (error) {
        showSnackbar("Failed to update notification settings", "error");
        console.error("Error updating master toggle:", error);

        setLocalPreferences(preferences);
      }
    },
    [dispatch, showSnackbar, preferences],
  );

  const updateGlobalSetting = useCallback(
    async (settingKey, value) => {
      try {

        setLocalPreferences((prev) => ({ ...prev, [settingKey]: value }));

        await dispatch(updateNotificationPreference({ [settingKey]: value }));

        const messages = {
          doNotDisturb: value
            ? "Do Not Disturb mode enabled"
            : "Do Not Disturb mode disabled",
          notificationSound: value
            ? "Notification sounds enabled"
            : "Notification sounds disabled",
          browserNotifications: value
            ? "Browser notifications enabled"
            : "Browser notifications disabled",
        };

        showSnackbar(messages[settingKey] || "Setting updated", "success");
      } catch (error) {
        showSnackbar("Failed to update setting", "error");
        console.error("Error updating global setting:", error);

        setLocalPreferences(preferences);
      }
    },
    [dispatch, showSnackbar, preferences],
  );

  const updateServiceToggle = useCallback(
    async (serviceId, enabled) => {
      try {
        const serviceName =
          NOTIFICATION_SERVICES[
            Object.keys(NOTIFICATION_SERVICES).find(
              (key) => NOTIFICATION_SERVICES[key].id === serviceId,
            )
          ]?.name || "Service";

        const camelCaseId = serviceId
          .split("_")
          .map((word, index) =>
            index === 0
              ? word.toLowerCase()
              : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
          )
          .join("");
        const fieldName = `${camelCaseId}Enabled`;

        setLocalPreferences((prev) => ({ ...prev, [fieldName]: enabled }));

        await dispatch(updateNotificationPreference({ [fieldName]: enabled }));

        showSnackbar(
          `${serviceName} notifications ${enabled ? "enabled" : "disabled"}`,
          "success",
        );
      } catch (error) {
        showSnackbar("Failed to update service notifications", "error");
        console.error("Error updating service toggle:", error);

        setLocalPreferences(preferences);
      }
    },
    [dispatch, showSnackbar, preferences],
  );

  const updateNotificationToggle = useCallback(
    async (notificationId, enabled) => {
      try {

        const camelCaseId = notificationId
          .split("_")
          .map((word, index) =>
            index === 0
              ? word.toLowerCase()
              : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
          )
          .join("");
        const fieldName = `${camelCaseId}Enabled`;

        setLocalPreferences((prev) => ({ ...prev, [fieldName]: enabled }));

        await dispatch(updateNotificationPreference({ [fieldName]: enabled }));

        showSnackbar(
          `Notification ${enabled ? "enabled" : "disabled"}`,
          "success",
        );
      } catch (error) {
        showSnackbar("Failed to update notification", "error");
        console.error("Error updating notification toggle:", error);

        setLocalPreferences(preferences);
      }
    },
    [dispatch, showSnackbar, preferences],
  );

  const updateNotificationFrequency = useCallback(
    async (notificationId, frequency) => {
      try {

        const jsonPrefs = localPreferences?.notificationPreferencesJson
          ? JSON.parse(localPreferences.notificationPreferencesJson)
          : {};

        if (!jsonPrefs.frequency) {
          jsonPrefs.frequency = {};
        }
        jsonPrefs.frequency[notificationId] = frequency;

        setLocalPreferences((prev) => ({
          ...prev,
          notificationPreferencesJson: JSON.stringify(jsonPrefs),
        }));

        await dispatch(
          updateNotificationPreference({
            notificationPreferencesJson: JSON.stringify(jsonPrefs),
          }),
        );

        showSnackbar(
          `Notification frequency updated to ${frequency}`,
          "success",
        );
      } catch (error) {
        showSnackbar("Failed to update frequency", "error");
        console.error("Error updating frequency:", error);

        setLocalPreferences(preferences);
      }
    },
    [dispatch, showSnackbar, localPreferences, preferences],
  );

  const updateNotificationMethod = useCallback(
    async (notificationId, method, enabled) => {
      try {

        const jsonPrefs = localPreferences?.notificationPreferencesJson
          ? JSON.parse(localPreferences.notificationPreferencesJson)
          : {};

        if (!jsonPrefs.deliveryMethods) {
          jsonPrefs.deliveryMethods = {};
        }
        if (!jsonPrefs.deliveryMethods[notificationId]) {
          jsonPrefs.deliveryMethods[notificationId] = [];
        }

        if (enabled) {
          if (!jsonPrefs.deliveryMethods[notificationId].includes(method)) {
            jsonPrefs.deliveryMethods[notificationId].push(method);
          }
        } else {
          jsonPrefs.deliveryMethods[notificationId] = jsonPrefs.deliveryMethods[
            notificationId
          ].filter((m) => m !== method);
        }

        setLocalPreferences((prev) => ({
          ...prev,
          notificationPreferencesJson: JSON.stringify(jsonPrefs),
        }));

        await dispatch(
          updateNotificationPreference({
            notificationPreferencesJson: JSON.stringify(jsonPrefs),
          }),
        );

        showSnackbar(
          `${method.toUpperCase()} notifications ${
            enabled ? "enabled" : "disabled"
          }`,
          "success",
        );
      } catch (error) {
        showSnackbar("Failed to update delivery method", "error");
        console.error("Error updating notification method:", error);

        setLocalPreferences(preferences);
      }
    },
    [dispatch, showSnackbar, localPreferences, preferences],
  );

  const updateQuietHours = useCallback(
    async (quietHoursSettings) => {
      try {

        const jsonPrefs = localPreferences?.notificationPreferencesJson
          ? JSON.parse(localPreferences.notificationPreferencesJson)
          : {};

        jsonPrefs.quietHours = {
          ...jsonPrefs.quietHours,
          ...quietHoursSettings,
        };

        setLocalPreferences((prev) => ({
          ...prev,
          notificationPreferencesJson: JSON.stringify(jsonPrefs),
        }));

        await dispatch(
          updateNotificationPreference({
            notificationPreferencesJson: JSON.stringify(jsonPrefs),
          }),
        );

        showSnackbar("Quiet hours updated", "success");
      } catch (error) {
        showSnackbar("Failed to update quiet hours", "error");
        console.error("Error updating quiet hours:", error);

        setLocalPreferences(preferences);
      }
    },
    [dispatch, showSnackbar, localPreferences, preferences],
  );

  const resetToDefaults = useCallback(async () => {
    try {
      await dispatch(resetNotificationPreferences());
      showSnackbar("Notification settings reset to defaults", "success");
    } catch (error) {
      showSnackbar("Failed to reset settings", "error");
      console.error("Error resetting notification settings:", error);
    }
  }, [dispatch, showSnackbar]);

  return {
    preferences: localPreferences,
    loading,
    updating,
    error,
    updateMasterToggle,
    updateGlobalSetting,
    updateServiceToggle,
    updateNotificationToggle,
    updateNotificationFrequency,
    updateNotificationMethod,
    updateQuietHours,
    resetToDefaults,
  };
};
