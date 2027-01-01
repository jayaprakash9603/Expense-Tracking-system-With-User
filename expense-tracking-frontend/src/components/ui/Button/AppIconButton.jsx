import React from "react";
import { IconButton as MuiIconButton, Tooltip } from "@mui/material";
import PropTypes from "prop-types";
import { useTheme } from "../../../hooks/useTheme";

const AppIconButton = React.forwardRef(
  (
    {
      children,
      size = "medium",
      color = "default",
      disabled = false,
      tooltip,
      tooltipPlacement = "top",
      onClick,
      sx = {},
      ...restProps
    },
    ref,
  ) => {
    const { colors } = useTheme();

    const sizeConfig = {
      small: {
        width: "32px",
        height: "32px",
        fontSize: "18px",
      },
      medium: {
        width: "40px",
        height: "40px",
        fontSize: "22px",
      },
      large: {
        width: "48px",
        height: "48px",
        fontSize: "26px",
      },
    };

    const currentSize = sizeConfig[size] || sizeConfig.medium;

    const colorStyles = {
      default: {
        color: "var(--color-secondary-text)" || "#9ca3af",
        "&:hover": {
          color: "var(--color-primary-text)" || "#fff",
          backgroundColor: "var(--color-hover-bg)" || "rgba(255, 255, 255, 0.08)",
        },
      },
      primary: {
        color: "var(--color-primary-accent)" || "#00DAC6",
        "&:hover": {
          backgroundColor: "rgba(0, 218, 198, 0.15)",
        },
      },
      error: {
        color: "var(--color-error)" || "#ef4444",
        "&:hover": {
          backgroundColor: "rgba(239, 68, 68, 0.15)",
        },
      },
      inherit: {
        color: "inherit",
        "&:hover": {
          backgroundColor: "var(--color-hover-bg)" || "rgba(255, 255, 255, 0.08)",
        },
      },
    };

    const baseStyles = {
      width: currentSize.width,
      height: currentSize.height,
      borderRadius: "8px",
      transition: "all 0.2s ease-in-out",
      "& .MuiSvgIcon-root": {
        fontSize: currentSize.fontSize,
      },
      "&:disabled": {
        color: colors.disabled_text || "#555",
      },
      ...(colorStyles[color] || colorStyles.default),
      ...sx,
    };

    const iconButton = (
      <MuiIconButton
        ref={ref}
        size={size}
        disabled={disabled}
        onClick={onClick}
        sx={baseStyles}
        {...restProps}
      >
        {children}
      </MuiIconButton>
    );

    if (tooltip && !disabled) {
      return (
        <Tooltip title={tooltip} placement={tooltipPlacement} arrow>
          {iconButton}
        </Tooltip>
      );
    }

    return iconButton;
  },
);

AppIconButton.displayName = "AppIconButton";

AppIconButton.propTypes = {

  children: PropTypes.node.isRequired,

  size: PropTypes.oneOf(["small", "medium", "large"]),

  color: PropTypes.oneOf(["default", "primary", "error", "inherit"]),

  disabled: PropTypes.bool,

  tooltip: PropTypes.string,

  tooltipPlacement: PropTypes.oneOf([
    "top",
    "bottom",
    "left",
    "right",
    "top-start",
    "top-end",
    "bottom-start",
    "bottom-end",
  ]),

  onClick: PropTypes.func,

  sx: PropTypes.object,
};

export default AppIconButton;
