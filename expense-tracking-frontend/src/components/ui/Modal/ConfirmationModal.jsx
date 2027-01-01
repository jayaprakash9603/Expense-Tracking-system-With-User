import React, { forwardRef, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography } from "@mui/material";
import {
  Check as ConfirmIcon,
  Close as DeclineIcon,
  Warning as WarningIcon,
  Delete as DeleteIcon,
  HelpOutline as QuestionIcon,
} from "@mui/icons-material";
import AppModal from "./AppModal";
import { useTheme } from "../../../hooks/useTheme";

const ConfirmationModal = forwardRef(function ConfirmationModal(
  {

    open,
    onClose,
    title = "Confirmation",
    message = "Are you sure you want to proceed?",

    onConfirm,
    onDecline,
    confirmText = "Confirm",
    declineText = "Cancel",
    confirmIcon,
    declineIcon,

    variant = "default",

    data,
    dataLabels = {},

    loading = false,
    enableKeyboardShortcuts = true,

    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const variantConfig = {
    default: {
      confirmColor: colors.primary_accent,
      icon: <QuestionIcon sx={{ fontSize: 48 }} />,
      iconBg: `${colors.primary_accent}20`,
      iconColor: colors.primary_accent,
    },
    danger: {
      confirmColor: "#f44336",
      icon: <DeleteIcon sx={{ fontSize: 48 }} />,
      iconBg: "#f4433620",
      iconColor: "#f44336",
    },
    warning: {
      confirmColor: "#ff9800",
      icon: <WarningIcon sx={{ fontSize: 48 }} />,
      iconBg: "#ff980020",
      iconColor: "#ff9800",
    },
  };

  const config = variantConfig[variant] || variantConfig.default;

  const handleConfirm = useCallback(
    (event) => {
      onConfirm?.(event);
    },
    [onConfirm],
  );

  const handleDecline = useCallback(
    (event) => {
      onDecline?.(event);
      onClose?.(event, "decline");
    },
    [onDecline, onClose],
  );

  useEffect(() => {
    if (!open || !enableKeyboardShortcuts || loading) return;

    const handleKeyDown = (event) => {
      if (event.key.toLowerCase() === "y") {
        event.preventDefault();
        handleConfirm(event);
      } else if (event.key.toLowerCase() === "n" || event.key === "Escape") {
        event.preventDefault();
        handleDecline(event);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, enableKeyboardShortcuts, loading, handleConfirm, handleDecline]);

  const hasData = data && Object.keys(data).length > 0;

  const footer = (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        width: "100%",
        justifyContent: hasData ? "space-between" : "center",
      }}
    >

      <Button
        onClick={handleDecline}
        disabled={loading}
        variant="outlined"
        startIcon={declineIcon || <DeclineIcon />}
        title={enableKeyboardShortcuts ? `${declineText} (N)` : declineText}
        sx={{
          flex: hasData ? 1 : undefined,
          minWidth: 120,
          color: "var(--color-secondary-text)",
          borderColor: "var(--color-border-color)",
          "&:hover": {
            borderColor: "#f44336",
            backgroundColor: "#f4433610",
            color: "#f44336",
          },
        }}
      >
        {declineText}
      </Button>

      <Button
        onClick={handleConfirm}
        disabled={loading}
        variant="contained"
        startIcon={confirmIcon || <ConfirmIcon />}
        title={enableKeyboardShortcuts ? `${confirmText} (Y)` : confirmText}
        sx={{
          flex: hasData ? 1 : undefined,
          minWidth: 120,
          backgroundColor: config.confirmColor,
          "&:hover": {
            backgroundColor: config.confirmColor,
            opacity: 0.9,
          },
        }}
      >
        {confirmText}
      </Button>
    </Box>
  );

  return (
    <AppModal
      ref={ref}
      open={open}
      onClose={loading ? undefined : onClose}
      title={title}
      footer={footer}
      footerAlign="center"
      size={hasData ? "md" : "sm"}
      disableEscapeKeyDown={loading}
      {...rest}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          py: hasData ? 1 : 2,
        }}
      >

        {!hasData && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 80,
              height: 80,
              borderRadius: "50%",
              backgroundColor: config.iconBg,
              color: config.iconColor,
              mb: 2,
            }}
          >
            {config.icon}
          </Box>
        )}

        <Typography
          variant="body1"
          sx={{
            color: "var(--color-primary-text)",
            fontSize: "1.1rem",
            fontWeight: 500,
            maxWidth: 400,
            mb: hasData ? 3 : 0,
          }}
        >
          {message}
        </Typography>

        {hasData && (
          <Box
            sx={{
              width: "100%",
              backgroundColor: colors.tertiary_bg,
              borderRadius: 2,
              p: 2,
              textAlign: "left",
            }}
          >
            {Object.entries(data).map(([key, value]) => {
              if (value === undefined || value === null) return null;
              const label = dataLabels[key] || key;
              return (
                <Box
                  key={key}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    py: 0.75,
                    borderBottom: `1px solid ${colors.border_color}`,
                    "&:last-child": { borderBottom: "none" },
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: "var(--color-secondary-text)" }}
                  >
                    {label}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "var(--color-primary-text)", fontWeight: 500 }}
                  >
                    {String(value)}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    </AppModal>
  );
});

ConfirmationModal.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func.isRequired,

  title: PropTypes.string,

  message: PropTypes.node,

  onConfirm: PropTypes.func,

  onDecline: PropTypes.func,

  confirmText: PropTypes.string,

  declineText: PropTypes.string,

  confirmIcon: PropTypes.node,

  declineIcon: PropTypes.node,

  variant: PropTypes.oneOf(["default", "danger", "warning"]),

  data: PropTypes.object,

  dataLabels: PropTypes.object,

  loading: PropTypes.bool,

  enableKeyboardShortcuts: PropTypes.bool,
};

export default ConfirmationModal;
