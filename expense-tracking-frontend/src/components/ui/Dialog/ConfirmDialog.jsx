import React from "react";
import PropTypes from "prop-types";
import AppDialog from "./AppDialog";
import { PrimaryButton, SecondaryButton } from "../Button";

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = "Confirm",
  message,
  children,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmLoading = false,
  confirmDisabled = false,
  maxWidth = "xs",
  ...props
}) => {
  const handleConfirm = () => {
    onConfirm?.();
  };

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      title={title}
      maxWidth={maxWidth}
      actions={
        <>
          <SecondaryButton onClick={onClose} disabled={confirmLoading}>
            {cancelText}
          </SecondaryButton>
          <PrimaryButton
            onClick={handleConfirm}
            disabled={confirmDisabled || confirmLoading}
          >
            {confirmLoading ? "Loading..." : confirmText}
          </PrimaryButton>
        </>
      }
      {...props}
    >
      {message && (
        <span style={{ fontSize: "0.95rem", lineHeight: 1.6 }}>{message}</span>
      )}
      {children}
    </AppDialog>
  );
};

ConfirmDialog.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func.isRequired,

  onConfirm: PropTypes.func.isRequired,

  title: PropTypes.string,

  message: PropTypes.node,

  children: PropTypes.node,

  confirmText: PropTypes.string,

  cancelText: PropTypes.string,

  confirmLoading: PropTypes.bool,

  confirmDisabled: PropTypes.bool,

  maxWidth: PropTypes.oneOf(["xs", "sm", "md", "lg", "xl", false]),
};

export default ConfirmDialog;
