import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Box, Button, CircularProgress } from "@mui/material";
import { Save as SaveIcon, Close as CancelIcon } from "@mui/icons-material";
import AppModal from "./AppModal";
import { useTheme } from "../../../hooks/useTheme";

const FormModal = forwardRef(function FormModal(
  {

    open,
    onClose,
    children,
    title,

    onSave,
    onCancel,
    saveText = "Save",
    cancelText = "Cancel",
    saveIcon,
    cancelIcon,
    showSaveIcon = true,
    showCancelIcon = false,

    loading = false,
    disabled = false,
    saveDisabled = false,

    closeOnSave = false,
    confirmClose = false,

    size = "md",
    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const handleSave = async (event) => {
    if (onSave) {
      const result = await onSave(event);
      if (closeOnSave && result !== false) {
        onClose?.(event, "save");
      }
    }
  };

  const handleCancel = (event) => {
    if (onCancel) {
      onCancel(event);
    }
    onClose?.(event, "cancel");
  };

  const footer = (
    <Box
      sx={{
        display: "flex",
        gap: 1.5,
        width: "100%",
        justifyContent: "flex-end",
      }}
    >

      <Button
        onClick={handleCancel}
        disabled={loading}
        variant="outlined"
        startIcon={showCancelIcon ? cancelIcon || <CancelIcon /> : undefined}
        sx={{
          color: "var(--color-secondary-text)",
          borderColor: "var(--color-border-color)",
          "&:hover": {
            borderColor: colors.primary_text,
            backgroundColor: "var(--color-hover-bg)",
          },
        }}
      >
        {cancelText}
      </Button>

      <Button
        onClick={handleSave}
        disabled={loading || disabled || saveDisabled}
        variant="contained"
        startIcon={
          loading ? (
            <CircularProgress size={18} color="inherit" />
          ) : showSaveIcon ? (
            saveIcon || <SaveIcon />
          ) : undefined
        }
        sx={{
          backgroundColor: colors.primary_accent,
          color: colors.primary_bg,
          "&:hover": {
            backgroundColor: colors.primary_accent,
            opacity: 0.9,
          },
          "&:disabled": {
            backgroundColor: colors.disabled_bg,
            color: "var(--color-secondary-text)",
          },
        }}
      >
        {loading ? "Saving..." : saveText}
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
      footerAlign="right"
      size={size}
      disableBackdropClick={loading || confirmClose}
      disableEscapeKeyDown={loading}
      {...rest}
    >
      {children}
    </AppModal>
  );
});

FormModal.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func.isRequired,

  children: PropTypes.node,

  title: PropTypes.node,

  onSave: PropTypes.func,

  onCancel: PropTypes.func,

  saveText: PropTypes.string,

  cancelText: PropTypes.string,

  saveIcon: PropTypes.node,

  cancelIcon: PropTypes.node,

  showSaveIcon: PropTypes.bool,

  showCancelIcon: PropTypes.bool,

  loading: PropTypes.bool,

  disabled: PropTypes.bool,

  saveDisabled: PropTypes.bool,

  closeOnSave: PropTypes.bool,

  confirmClose: PropTypes.bool,

  size: PropTypes.oneOf(["sm", "md", "lg", "xl", "fullWidth"]),
};

export default FormModal;
