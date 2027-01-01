import React, { useState } from "react";
import {
  Box,
  Typography,
  Switch,
  Chip,
  IconButton,
  Collapse,
  FormControlLabel,
} from "@mui/material";
import { AppCheckbox } from "../../../components/ui";
import {
  ExpandMore as ExpandMoreIcon,
  Email as EmailIcon,
  Notifications as NotificationsIcon,
  PhoneAndroid as PhoneIcon,
  Sms as SmsIcon,
} from "@mui/icons-material";
import {
  NOTIFICATION_METHODS,
  NOTIFICATION_FREQUENCY_OPTIONS,
} from "../constants/notificationConfig";
import { AppSelect } from "../../../components/ui";

const NotificationItem = ({
  notification,
  preferences,
  onToggle,
  onFrequencyChange,
  onMethodToggle,
  colors,
  serviceEnabled,
  serviceColor,
}) => {
  const [expanded, setExpanded] = useState(false);
  const NotificationIcon = notification.icon;

  const isEnabled = preferences?.enabled ?? notification.defaultEnabled;
  const frequency = preferences?.frequency ?? "instant";
  const methods = preferences?.methods ?? notification.methods;

  const methodIcons = {
    [NOTIFICATION_METHODS.IN_APP]: NotificationsIcon,
    [NOTIFICATION_METHODS.EMAIL]: EmailIcon,
    [NOTIFICATION_METHODS.PUSH]: PhoneIcon,
    [NOTIFICATION_METHODS.SMS]: SmsIcon,
  };

  const priorityColors = {
    low: "#64748b",
    medium: "#3b82f6",
    high: "#f59e0b",
    critical: "#ef4444",
  };

  const priorityLabels = {
    low: "Low",
    medium: "Medium",
    high: "High",
    critical: "Critical",
  };

  return (
    <Box
      sx={{
        backgroundColor: "var(--color-primary-bg)",
        border: "1px solid var(--color-border-color)",
        borderRadius: "8px",
        overflow: "hidden",
        opacity: serviceEnabled ? (isEnabled ? 1 : 0.6) : 0.5,
        transition: "all 0.2s ease",
        pointerEvents: serviceEnabled ? "auto" : "none",
        "&:hover": {
          borderColor: serviceEnabled ? serviceColor : colors.border_color,
        },
      }}
    >

      <Box
        sx={{
          p: 1.5,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >

        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: `${priorityColors[notification.priority]}20`,
            color: priorityColors[notification.priority],
            flexShrink: 0,
          }}
        >
          <NotificationIcon sx={{ fontSize: 20 }} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.3 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: colors.text_primary,
                fontSize: "14px",
              }}
            >
              {notification.title}
            </Typography>
            <Chip
              size="small"
              label={priorityLabels[notification.priority]}
              sx={{
                height: 18,
                fontSize: "10px",
                fontWeight: 600,
                backgroundColor: `${priorityColors[notification.priority]}15`,
                color: priorityColors[notification.priority],
                "& .MuiChip-label": { px: 0.75 },
              }}
            />
          </Box>
          <Typography
            variant="caption"
            sx={{
              color: colors.text_muted,
              fontSize: "12px",
              lineHeight: 1.3,
              display: "block",
            }}
          >
            {notification.description}
          </Typography>
        </Box>

        <Switch
          checked={serviceEnabled ? isEnabled : false}
          onChange={(e) => onToggle(e.target.checked)}
          disabled={!serviceEnabled}
          size="small"
          sx={{
            "& .MuiSwitch-switchBase.Mui-checked": {
              color: serviceColor,
            },
            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
              backgroundColor: serviceColor,
            },
            "& .MuiSwitch-switchBase.Mui-disabled": {
              opacity: 0.5,
            },
          }}
        />

        {isEnabled && serviceEnabled && (
          <IconButton
            size="small"
            onClick={() => setExpanded(!expanded)}
            sx={{
              color: colors.text_muted,
              padding: "4px",
            }}
          >
            <ExpandMoreIcon
              sx={{
                fontSize: 20,
                transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.2s ease",
              }}
            />
          </IconButton>
        )}
      </Box>

      <Collapse in={expanded && isEnabled && serviceEnabled}>
        <Box
          sx={{
            px: 2,
            pb: 2,
            pt: 0,
            backgroundColor: "var(--color-secondary-bg)",
            borderTop: `1px solid ${colors.border_color}`,
          }}
        >

          <Box sx={{ mb: 2 }}>
            <Typography
              variant="caption"
              sx={{
                color: colors.text_muted,
                fontSize: "11px",
                fontWeight: 600,
                textTransform: "uppercase",
                mb: 1,
                display: "block",
              }}
            >
              Notification Frequency
            </Typography>
            <AppSelect
              value={frequency}
              onValueChange={onFrequencyChange}
              size="small"
              fullWidth
              ariaLabel="Notification Frequency"
              options={NOTIFICATION_FREQUENCY_OPTIONS.map((option) => {
                const OptionIcon = option.icon;
                return {
                  value: option.value,
                  label: option.label,
                  icon: OptionIcon ? (
                    <OptionIcon sx={{ fontSize: "1rem", opacity: 0.85 }} />
                  ) : undefined,
                };
              })}
            />
          </Box>

          <Box>
            <Typography
              variant="caption"
              sx={{
                color: colors.text_muted,
                fontSize: "11px",
                fontWeight: 600,
                textTransform: "uppercase",
                mb: 1,
                display: "block",
              }}
            >
              Delivery Methods
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              {Object.entries(notification.methods).map(([method, _]) => {
                const MethodIcon = methodIcons[method];
                const methodLabels = {
                  [NOTIFICATION_METHODS.IN_APP]: "In-App",
                  [NOTIFICATION_METHODS.EMAIL]: "Email",
                  [NOTIFICATION_METHODS.PUSH]: "Push",
                  [NOTIFICATION_METHODS.SMS]: "SMS",
                };

                const methodKey = method === "in_app" ? "inApp" : method;

                return (
                  <FormControlLabel
                    key={method}
                    control={
                      <AppCheckbox
                        checked={methods[methodKey] ?? false}
                        onChange={(e) =>
                          onMethodToggle(method, e.target.checked)
                        }
                        size="small"
                        color={serviceColor}
                        sx={{ color: colors.text_muted }}
                      />
                    }
                    label={
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <MethodIcon
                          sx={{ fontSize: 16, color: colors.text_muted }}
                        />
                        <Typography
                          variant="body2"
                          sx={{ fontSize: "13px", color: colors.text_primary }}
                        >
                          {methodLabels[method]}
                        </Typography>
                      </Box>
                    }
                    sx={{ m: 0 }}
                  />
                );
              })}
            </Box>
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
};

export default NotificationItem;
