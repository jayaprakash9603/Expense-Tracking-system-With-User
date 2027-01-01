import React from "react";
import { Box, Typography } from "@mui/material";
import TodayIcon from "@mui/icons-material/Today";

const JumpToTodayButton = ({
  onClick,
  isToday = false,
  visible = true,
  hideWhenActive = true,
  position = "absolute",
  customPosition = { top: 16, right: 70 },
  buttonText = null,
  viewType = "month",
  customStyles = {},
  zIndex = 20,
}) => {
  const defaultText = viewType === "month" ? "Current Month" : "Today";
  const displayText = buttonText || defaultText;

  if (!visible) return null;
  if (isToday && hideWhenActive) return null;

  const isDisabled = Boolean(isToday);

  const baseStyles = {
    position: position,
    background: "var(--color-primary-accent)",
    color: "var(--color-button-text, #fff)",
    padding: "8px 16px",
    borderRadius: "24px",
    boxShadow: 3,
    transition: "all 0.3s ease",
    zIndex: zIndex,
    display: "flex",
    alignItems: "center",
    gap: 1,
    flexShrink: 0,
    cursor: isDisabled ? "default" : "pointer",
    ...(isDisabled
      ? {
          opacity: 0.75,
          filter: "saturate(0.9)",
          boxShadow: 1,
        }
      : {
          "&:hover": {
            filter: "brightness(0.92)",
            transform: "scale(1.03)",
            boxShadow: 4,
          },
        }),
    ...customPosition,
    ...customStyles,
  };

  return (
    <Box onClick={isDisabled ? undefined : onClick} sx={baseStyles}>
      <TodayIcon sx={{ fontSize: 20 }} />
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          fontSize: "0.875rem",
          whiteSpace: "nowrap",
        }}
      >
        {displayText}
      </Typography>
    </Box>
  );
};

export default JumpToTodayButton;
