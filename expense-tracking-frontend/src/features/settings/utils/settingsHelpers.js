import {
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
} from "@mui/icons-material";
import { PROFILE_VISIBILITY_LABELS } from "../constants/settingsConfig";

export const getThemeIcon = (isDark) => {
  return isDark ? DarkModeIcon : LightModeIcon;
};

export const getThemeDescription = (isDark) => {
  return `Currently using ${isDark ? "dark" : "light"} mode`;
};

export const getProfileVisibilityChipColor = (visibility) => {
  const colorMap = {
    PUBLIC: "rgba(34, 197, 94, 0.2)",
    FRIENDS: "rgba(59, 130, 246, 0.2)",
    PRIVATE: "rgba(239, 68, 68, 0.2)",
  };
  return colorMap[visibility] || "";
};

export const getProfileVisibilityTextColor = (visibility) => {
  const colorMap = {
    PUBLIC: "#22c55e",
    FRIENDS: "#3b82f6",
    PRIVATE: "#ef4444",
  };
  return colorMap[visibility] || "";
};

export const getProfileVisibilityLabel = (visibility, t) => {
  const labelData = PROFILE_VISIBILITY_LABELS[visibility];
  if (!labelData) return "";
  return t
    ? labelData.labelKey
      ? t(labelData.labelKey)
      : labelData.label
    : labelData.label;
};

export const getToggleMessage = (settingName, isEnabled) => {
  return `${settingName} ${isEnabled ? "enabled" : "disabled"}`;
};
