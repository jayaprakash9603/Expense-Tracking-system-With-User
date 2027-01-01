import React from "react";
import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AppDialog from "./AppDialog";
import { DangerButton, SecondaryButton } from "../Button";
import { useTheme } from "../../../hooks/useTheme";

const DeleteDialog = ({
  open,
  onClose,
  onDelete,
  title = "Delete Item",
  message,
  itemName,
  itemType = "item",
  deleteText = "Delete",
  cancelText = "Cancel",
  deleteLoading = false,
  deleteDisabled = false,
  showWarningIcon = true,
  maxWidth = "xs",
  ...props
}) => {
  const { colors } = useTheme();

  const handleDelete = () => {
    onDelete?.();
  };

  const defaultMessage = itemName
    ? `Are you sure you want to delete "${itemName}"? This action cannot be undone.`
    : `Are you sure you want to delete this ${itemType}? This action cannot be undone.`;

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      title={title}
      maxWidth={maxWidth}
      actions={
        <>
          <SecondaryButton onClick={onClose} disabled={deleteLoading}>
            {cancelText}
          </SecondaryButton>
          <DangerButton
            onClick={handleDelete}
            disabled={deleteDisabled || deleteLoading}
          >
            {deleteLoading ? "Deleting..." : deleteText}
          </DangerButton>
        </>
      }
      {...props}
    >
      <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
        {showWarningIcon && (
          <Box
            sx={{
              backgroundColor: "rgba(239, 68, 68, 0.15)",
              borderRadius: "50%",
              padding: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <WarningAmberIcon
              sx={{
                color: "var(--color-error)" || "#ef4444",
                fontSize: "24px",
              }}
            />
          </Box>
        )}
        <Typography
          sx={{
            fontSize: "0.95rem",
            lineHeight: 1.6,
            color: "var(--color-primary-text)" || "#fff",
          }}
        >
          {message || defaultMessage}
        </Typography>
      </Box>
    </AppDialog>
  );
};

DeleteDialog.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func.isRequired,

  onDelete: PropTypes.func.isRequired,

  title: PropTypes.string,

  message: PropTypes.node,

  itemName: PropTypes.string,

  itemType: PropTypes.string,

  deleteText: PropTypes.string,

  cancelText: PropTypes.string,

  deleteLoading: PropTypes.bool,

  deleteDisabled: PropTypes.bool,

  showWarningIcon: PropTypes.bool,

  maxWidth: PropTypes.oneOf(["xs", "sm", "md", "lg", "xl", false]),
};

export default DeleteDialog;
