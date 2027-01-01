import React, { forwardRef, useCallback } from "react";
import PropTypes from "prop-types";
import { Snackbar, Alert, AlertTitle } from "@mui/material";
import { useTheme } from "../../../hooks/useTheme";

const AppSnackbar = forwardRef(function AppSnackbar(
  {

    open,
    message,
    onClose,
    severity = "info",

    autoHideDuration = 4000,
    anchorOrigin = { vertical: "bottom", horizontal: "center" },

    title,
    variant = "filled",
    action,
    icon,
    closeText = "Close",

    alertProps = {},
    sx,
    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const handleClose = useCallback(
    (event, reason) => {

      if (reason === "clickaway") {
        return;
      }
      onClose?.(event, reason);
    },
    [onClose],
  );

  const getAlertStyles = () => {
    const baseStyles = {
      width: "100%",
      minWidth: 280,
      maxWidth: 500,
      borderRadius: 2,
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    };

    if (variant === "standard") {
      return {
        ...baseStyles,
        backgroundColor: "var(--color-secondary-bg)",
        border: "1px solid var(--color-border-color)",
        "& .MuiAlert-message": {
          color: "var(--color-primary-text)",
        },
      };
    }

    return baseStyles;
  };

  return (
    <Snackbar
      ref={ref}
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={handleClose}
      anchorOrigin={anchorOrigin}
      sx={sx}
      {...rest}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        variant={variant}
        action={action}
        icon={icon}
        closeText={closeText}
        sx={getAlertStyles()}
        {...alertProps}
      >
        {title && <AlertTitle>{title}</AlertTitle>}
        {message}
      </Alert>
    </Snackbar>
  );
});

AppSnackbar.propTypes = {

  open: PropTypes.bool.isRequired,

  message: PropTypes.node.isRequired,

  onClose: PropTypes.func.isRequired,

  severity: PropTypes.oneOf(["success", "error", "warning", "info"]),

  autoHideDuration: PropTypes.number,

  anchorOrigin: PropTypes.shape({
    vertical: PropTypes.oneOf(["top", "bottom"]),
    horizontal: PropTypes.oneOf(["left", "center", "right"]),
  }),

  title: PropTypes.string,

  variant: PropTypes.oneOf(["filled", "outlined", "standard"]),

  action: PropTypes.node,

  icon: PropTypes.node,

  closeText: PropTypes.string,

  alertProps: PropTypes.object,

  sx: PropTypes.object,
};

export default AppSnackbar;
