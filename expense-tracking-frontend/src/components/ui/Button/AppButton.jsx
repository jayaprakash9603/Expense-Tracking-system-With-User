import React from "react";
import { Button as MuiButton } from "@mui/material";
import PropTypes from "prop-types";
import { useTheme } from "../../../hooks/useTheme";

const AppButton = React.forwardRef(
  (
    {
      children,
      variant = "contained",
      size = "medium",
      color = "primary",
      disabled = false,
      fullWidth = false,
      startIcon,
      endIcon,
      onClick,
      type = "button",
      sx = {},
      ...restProps
    },
    ref
  ) => {
    const { colors } = useTheme();

    const sizeConfig = {
      small: {
        height: "32px",
        fontSize: "13px",
        padding: "6px 12px",
      },
      medium: {
        height: "40px",
        fontSize: "14px",
        padding: "8px 16px",
      },
      large: {
        height: "48px",
        fontSize: "16px",
        padding: "10px 24px",
      },
    };

    const currentSize = sizeConfig[size] || sizeConfig.medium;

    const baseStyles = {
      height: currentSize.height,
      fontSize: currentSize.fontSize,
      padding: currentSize.padding,
      fontWeight: 500,
      textTransform: "none",
      borderRadius: "8px",
      transition: "all 0.2s ease-in-out",
    };

    const variantStyles = {
      contained: {
        backgroundColor: colors.primary_accent || "#00DAC6",
        color: colors.button_text || "#000",
        "&:hover": {
          backgroundColor: colors.primary_accent_hover || "#00c4b2",
          boxShadow: "0 4px 12px rgba(0, 218, 198, 0.3)",
        },
        "&:disabled": {
          backgroundColor: colors.disabled_bg || "#555",
          color: colors.disabled_text || "#888",
        },
      },
      outlined: {
        backgroundColor: "transparent",
        color: "var(--color-primary-text)" || "#fff",
        borderColor: "var(--color-border-color)" || "rgb(75, 85, 99)",
        borderWidth: "1px",
        "&:hover": {
          backgroundColor: "var(--color-hover-bg)" || "rgba(255, 255, 255, 0.05)",
          borderColor: colors.primary_accent || "#00DAC6",
        },
        "&:disabled": {
          borderColor: colors.disabled_border || "#444",
          color: colors.disabled_text || "#888",
        },
      },
      text: {
        backgroundColor: "transparent",
        color: "var(--color-primary-accent)" || "#00DAC6",
        "&:hover": {
          backgroundColor: "var(--color-hover-bg)" || "rgba(0, 218, 198, 0.1)",
        },
        "&:disabled": {
          color: colors.disabled_text || "#888",
        },
      },
    };

    const colorOverrides =
      color === "error"
        ? {
            contained: {
              backgroundColor: colors.error || "#ef4444",
              "&:hover": {
                backgroundColor: colors.error_hover || "#dc2626",
                boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
              },
            },
            outlined: {
              borderColor: colors.error || "#ef4444",
              color: "var(--color-error)" || "#ef4444",
              "&:hover": {
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                borderColor: colors.error || "#ef4444",
              },
            },
            text: {
              color: "var(--color-error)" || "#ef4444",
              "&:hover": {
                backgroundColor: "rgba(239, 68, 68, 0.1)",
              },
            },
          }
        : {};

    const mergedStyles = {
      ...baseStyles,
      ...variantStyles[variant],
      ...(colorOverrides[variant] || {}),
      ...sx,
    };

    return (
      <MuiButton
        ref={ref}
        variant={variant}
        size={size}
        disabled={disabled}
        fullWidth={fullWidth}
        startIcon={startIcon}
        endIcon={endIcon}
        onClick={onClick}
        type={type}
        sx={mergedStyles}
        {...restProps}
      >
        {children}
      </MuiButton>
    );
  }
);

AppButton.displayName = "AppButton";

AppButton.propTypes = {

  children: PropTypes.node.isRequired,

  variant: PropTypes.oneOf(["contained", "outlined", "text"]),

  size: PropTypes.oneOf(["small", "medium", "large"]),

  color: PropTypes.oneOf(["primary", "secondary", "error", "inherit"]),

  disabled: PropTypes.bool,

  fullWidth: PropTypes.bool,

  startIcon: PropTypes.node,

  endIcon: PropTypes.node,

  onClick: PropTypes.func,

  type: PropTypes.oneOf(["button", "submit", "reset"]),

  sx: PropTypes.object,
};

export default AppButton;
