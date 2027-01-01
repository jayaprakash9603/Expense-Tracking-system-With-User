import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, useMediaQuery, Typography, Button, Divider } from "@mui/material";
import {
  NotificationsActive as NotificationsActiveIcon,
  Refresh as RefreshIcon,
  Lightbulb as LightbulbIcon,
} from "@mui/icons-material";
import { useTheme } from "../../../hooks/useTheme";
import { useSearchHighlight } from "../../../hooks/useSearchHighlight";
import ToastNotification from "../../../shared/ui/feedback/ToastNotification";

import SettingsHeader from "./SettingsHeader";
import SettingItem from "./SettingItem";
import NotificationServiceCard from "./NotificationServiceCard";
import NotificationItem from "./NotificationItem";

import { useSnackbar } from "../hooks/useSnackbar";
import { useNotificationSettings } from "../hooks/useNotificationSettings";

import {
  NOTIFICATION_SERVICES,
  GLOBAL_NOTIFICATION_SETTINGS,
} from "../constants/notificationConfig";

const NotificationSettings = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { colors, mode } = useTheme();
  const isSmallScreen = useMediaQuery("(max-width: 768px)");
  const isDark = mode === "dark";

  const { isItemHighlighted, currentParams } = useSearchHighlight({
    highlightDuration: 4000,
  });

  const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();
  const {
    preferences,
    loading,
    updating,
    updateMasterToggle,
    updateGlobalSetting,
    updateServiceToggle,
    updateNotificationToggle,
    updateNotificationFrequency,
    updateNotificationMethod,
    resetToDefaults,
  } = useNotificationSettings(showSnackbar);

  const [expandedServices, setExpandedServices] = useState({});

  useEffect(() => {
    const serviceFromUrl = currentParams.service;
    if (serviceFromUrl) {
      setExpandedServices((prev) => ({
        ...prev,
        [serviceFromUrl]: true,
      }));
    }
  }, [currentParams.service]);

  const toggleServiceExpansion = (serviceId) => {
    setExpandedServices((prev) => ({
      ...prev,
      [serviceId]: !prev[serviceId],
    }));
  };

  const toCamelCase = (str) => {
    return str
      .split("_")
      .map((word, index) =>
        index === 0
          ? word.toLowerCase()
          : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
      )
      .join("");
  };

  const isNotificationEnabled = (notificationId) => {
    if (!preferences) return false;

    if (!preferences.masterEnabled) return false;

    const camelCaseId = toCamelCase(notificationId);
    const fieldName = `${camelCaseId}Enabled`;
    return preferences[fieldName] || false;
  };

  const isServiceEnabled = (serviceId) => {
    if (!preferences) return false;

    if (!preferences.masterEnabled) return false;

    const camelCaseId = toCamelCase(serviceId);
    const fieldName = `${camelCaseId}Enabled`;
    return preferences[fieldName] || false;
  };

  const getNotificationFrequency = (notificationId) => {
    if (!preferences?.notificationPreferencesJson) return "instant";

    try {
      const jsonPrefs = JSON.parse(preferences.notificationPreferencesJson);
      return jsonPrefs?.frequency?.[notificationId] || "instant";
    } catch (e) {
      console.error("Error parsing notification preferences JSON:", e);
      return "instant";
    }
  };

  const getDeliveryMethods = (notificationId) => {
    console.log(`[getDeliveryMethods] Called for: ${notificationId}`);
    console.log(`[getDeliveryMethods] preferences:`, preferences);
    console.log(
      `[getDeliveryMethods] JSON field:`,
      preferences?.notificationPreferencesJson,
    );

    if (!preferences?.notificationPreferencesJson) {
      console.log(
        `[getDeliveryMethods] No JSON preferences for ${notificationId}, using defaults`,
      );
      return {
        inApp: true,
        email: false,
        push: false,
        sms: false,
      };
    }

    try {
      const jsonPrefs = JSON.parse(preferences.notificationPreferencesJson);
      const methods = jsonPrefs?.deliveryMethods?.[notificationId] || [];

      console.log(`[getDeliveryMethods] Parsed JSON:`, jsonPrefs);
      console.log(
        `[getDeliveryMethods] Methods array for ${notificationId}:`,
        methods,
      );

      const result = {
        inApp: methods.includes("in_app"),
        email: methods.includes("email"),
        push: methods.includes("push"),
        sms: methods.includes("sms"),
      };

      console.log(`[getDeliveryMethods] Returning:`, result);
      return result;
    } catch (e) {
      console.error(`[getDeliveryMethods] Error parsing JSON:`, e);
      return {
        inApp: true,
        email: false,
        push: false,
        sms: false,
      };
    }
  };

  const getEnabledNotificationsCount = (serviceId) => {
    if (!preferences) return 0;

    const notifications =
      NOTIFICATION_SERVICES[
        Object.keys(NOTIFICATION_SERVICES).find(
          (key) => NOTIFICATION_SERVICES[key].id === serviceId,
        )
      ]?.notifications || [];

    return notifications.filter((notif) => isNotificationEnabled(notif.id))
      .length;
  };

  return (
    <Box
      sx={{
        backgroundColor: "var(--color-primary-bg)",
        width: isSmallScreen ? "100vw" : "calc(100vw - 370px)",
        height: "calc(100vh - 100px)",
        borderRadius: isSmallScreen ? 0 : "8px",
        border: isSmallScreen ? "none" : `1px solid ${colors.border_color}`,
        mr: isSmallScreen ? 0 : "20px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >

      <SettingsHeader
        colors={colors}
        isSmallScreen={isSmallScreen}
        onBack={() => navigate(-1)}
        title="Notification Settings"
        subtitle="Manage how and when you receive notifications"
      />

      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          p: isSmallScreen ? 2 : 3,
          backgroundColor: "var(--color-secondary-bg)",
        }}
        className="custom-scrollbar"
      >
        <Box sx={{ maxWidth: 1000, mx: "auto" }}>

          <Box
            sx={{
              backgroundColor: "var(--color-primary-bg)",
              border: `2px solid ${colors.primary_accent}`,
              borderRadius: "12px",
              p: 3,
              mb: 3,
              background: `linear-gradient(135deg, ${colors.card_bg}, ${colors.primary_accent}08)`,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: "14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `linear-gradient(135deg, ${colors.primary_accent}, ${colors.primary_accent}CC)`,
                  boxShadow: `0 4px 14px ${colors.primary_accent}40`,
                }}
              >
                <NotificationsActiveIcon
                  sx={{ fontSize: 32, color: "#ffffff" }}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    color: colors.text_primary,
                    mb: 0.5,
                  }}
                >
                  {GLOBAL_NOTIFICATION_SETTINGS.MASTER_TOGGLE.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: colors.text_muted, lineHeight: 1.5 }}
                >
                  {GLOBAL_NOTIFICATION_SETTINGS.MASTER_TOGGLE.description}
                </Typography>
              </Box>
              <Box
                sx={{
                  transform: "scale(1.2)",
                }}
              >
                <SettingItem
                  icon={null}
                  title=""
                  description=""
                  isSwitch
                  switchChecked={preferences?.masterEnabled || false}
                  onSwitchChange={(e) => updateMasterToggle(e.target.checked)}
                  colors={colors}
                  hideBorder
                />
              </Box>
            </Box>

            <Box
              sx={{
                display: "flex",
                gap: 2,
                pt: 2,
                borderTop: `1px solid ${colors.border_color}`,
              }}
            >
              <Button
                variant="outlined"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={resetToDefaults}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  borderColor: "var(--color-border-color)",
                  color: colors.text_muted,
                  "&:hover": {
                    borderColor: colors.primary_accent,
                    backgroundColor: `${colors.primary_accent}10`,
                    color: "var(--color-primary-accent)",
                  },
                }}
              >
                Reset to Defaults
              </Button>
            </Box>
          </Box>

          <Box
            sx={{
              backgroundColor: "var(--color-primary-bg)",
              border: "1px solid var(--color-border-color)",
              borderRadius: "12px",
              p: 2,
              mb: 3,
              opacity: preferences?.masterEnabled ? 1 : 0.5,
              pointerEvents: preferences?.masterEnabled ? "auto" : "none",
              transition: "opacity 0.3s ease",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: colors.text_primary,
                mb: 2,
                fontSize: "16px",
              }}
            >
              Global Settings
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>

              <SettingItem
                icon={GLOBAL_NOTIFICATION_SETTINGS.DO_NOT_DISTURB.icon}
                title={GLOBAL_NOTIFICATION_SETTINGS.DO_NOT_DISTURB.title}
                description={
                  GLOBAL_NOTIFICATION_SETTINGS.DO_NOT_DISTURB.description
                }
                isSwitch
                switchChecked={preferences?.doNotDisturb || false}
                onSwitchChange={(e) =>
                  updateGlobalSetting("doNotDisturb", e.target.checked)
                }
                colors={colors}
                disabled={!preferences?.masterEnabled}
              />

              <Divider sx={{ my: 0.5, borderColor: "var(--color-border-color)" }} />

              <SettingItem
                icon={GLOBAL_NOTIFICATION_SETTINGS.NOTIFICATION_SOUND.icon}
                title={GLOBAL_NOTIFICATION_SETTINGS.NOTIFICATION_SOUND.title}
                description={
                  GLOBAL_NOTIFICATION_SETTINGS.NOTIFICATION_SOUND.description
                }
                isSwitch
                switchChecked={preferences?.notificationSound || false}
                onSwitchChange={(e) =>
                  updateGlobalSetting("notificationSound", e.target.checked)
                }
                colors={colors}
                disabled={!preferences?.masterEnabled}
              />

              <Divider sx={{ my: 0.5, borderColor: "var(--color-border-color)" }} />

              <SettingItem
                icon={GLOBAL_NOTIFICATION_SETTINGS.BROWSER_NOTIFICATIONS.icon}
                title={GLOBAL_NOTIFICATION_SETTINGS.BROWSER_NOTIFICATIONS.title}
                description={
                  GLOBAL_NOTIFICATION_SETTINGS.BROWSER_NOTIFICATIONS.description
                }
                isSwitch
                switchChecked={preferences?.browserNotifications || false}
                onSwitchChange={(e) =>
                  updateGlobalSetting("browserNotifications", e.target.checked)
                }
                colors={colors}
                disabled={!preferences?.masterEnabled}
              />

              <Divider sx={{ my: 0.5, borderColor: "var(--color-border-color)" }} />

              <SettingItem
                icon={GLOBAL_NOTIFICATION_SETTINGS.FLOATING_NOTIFICATIONS.icon}
                title={
                  GLOBAL_NOTIFICATION_SETTINGS.FLOATING_NOTIFICATIONS.title
                }
                description={
                  GLOBAL_NOTIFICATION_SETTINGS.FLOATING_NOTIFICATIONS
                    .description
                }
                isSwitch
                switchChecked={preferences?.floatingNotifications || false}
                onSwitchChange={(e) =>
                  updateGlobalSetting("floatingNotifications", e.target.checked)
                }
                colors={colors}
                disabled={!preferences?.masterEnabled}
              />
            </Box>
          </Box>

          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: colors.text_primary,
              mb: 2,
              fontSize: "18px",
              opacity: preferences?.masterEnabled ? 1 : 0.5,
              transition: "opacity 0.3s ease",
            }}
          >
            Notifications by Service
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              opacity: preferences?.masterEnabled ? 1 : 0.5,
              pointerEvents: preferences?.masterEnabled ? "auto" : "none",
              transition: "opacity 0.3s ease",
            }}
          >
            {Object.values(NOTIFICATION_SERVICES).map((service) => {
              const notificationCount = service.notifications.length;
              const enabledCount = getEnabledNotificationsCount(service.id);
              const serviceEnabled = isServiceEnabled(service.id);

              return (
                <Box
                  id={`setting-${service.id}`}
                  key={service.id}
                  className={
                    isItemHighlighted(service.id)
                      ? "setting-item-highlighted"
                      : ""
                  }
                  sx={{
                    borderRadius: "12px",
                    transition: "all 0.3s ease-in-out",
                    ...(isItemHighlighted(service.id) && {
                      boxShadow: `0 0 0 2px ${colors.primary_accent}`,
                    }),
                  }}
                >
                  <NotificationServiceCard
                    service={service}
                    serviceEnabled={serviceEnabled}
                    onServiceToggle={(enabled) =>
                      updateServiceToggle(service.id, enabled)
                    }
                    expanded={expandedServices[service.id] || false}
                    onToggleExpand={() => toggleServiceExpansion(service.id)}
                    colors={colors}
                    notificationCount={notificationCount}
                    enabledCount={enabledCount}
                  >

                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.5,
                      }}
                    >
                      {service.notifications.map((notification) => (
                        <Box
                          id={`setting-${notification.id}`}
                          key={notification.id}
                          className={
                            isItemHighlighted(notification.id)
                              ? "setting-item-highlighted"
                              : ""
                          }
                          sx={{
                            borderRadius: "8px",
                            transition: "all 0.3s ease-in-out",
                            ...(isItemHighlighted(notification.id) && {
                              backgroundColor: `${colors.primary_accent}15`,
                              boxShadow: `0 0 0 2px ${colors.primary_accent}`,
                              p: 1,
                              mx: -1,
                            }),
                          }}
                        >
                          <NotificationItem
                            notification={notification}
                            preferences={{
                              enabled: isNotificationEnabled(notification.id),
                              frequency: getNotificationFrequency(
                                notification.id,
                              ),
                              methods: getDeliveryMethods(notification.id),
                            }}
                            onToggle={(enabled) =>
                              updateNotificationToggle(notification.id, enabled)
                            }
                            onFrequencyChange={(frequency) =>
                              updateNotificationFrequency(
                                notification.id,
                                frequency,
                              )
                            }
                            onMethodToggle={(method, enabled) =>
                              updateNotificationMethod(
                                notification.id,
                                method,
                                enabled,
                              )
                            }
                            colors={colors}
                            serviceEnabled={serviceEnabled}
                            serviceColor={service.color}
                          />
                        </Box>
                      ))}
                    </Box>
                  </NotificationServiceCard>
                </Box>
              );
            })}
          </Box>

          <Box
            sx={{
              mt: 3,
              p: 2,
              backgroundColor: `${colors.primary_accent}10`,
              border: `1px solid ${colors.primary_accent}30`,
              borderRadius: "8px",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: colors.text_muted,
                fontSize: "13px",
                display: "flex",
                alignItems: "flex-start",
                gap: 1,
              }}
            >
              <LightbulbIcon
                sx={{
                  fontSize: 18,
                  mt: 0.15,
                  flexShrink: 0,
                  color: "var(--color-primary-accent)",
                }}
              />
              <span>
                <strong>Tip:</strong> Click on any notification to customize
                its frequency and delivery methods. All changes are saved
                automatically.
              </span>
            </Typography>
          </Box>
        </Box>
      </Box>

      <ToastNotification
        open={snackbar.open}
        message={snackbar.message}
        onClose={closeSnackbar}
        severity={snackbar.severity}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: ${colors.secondary_bg};
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${colors.primary_accent};
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${colors.primary_accent};
          opacity: 0.8;
        }

        @keyframes settingHighlightPulse {
          0% {
            box-shadow: 0 0 0 0 ${colors.primary_accent}66;
          }
          50% {
            box-shadow: 0 0 0 10px ${colors.primary_accent}00;
          }
          100% {
            box-shadow: 0 0 0 0 ${colors.primary_accent}00;
          }
        }

        .setting-item-highlighted {
          animation: settingHighlightPulse 1s ease-in-out 3;
        }
      `}</style>
    </Box>
  );
};

export default NotificationSettings;
