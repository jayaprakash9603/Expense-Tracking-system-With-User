import React from "react";
import {
  Dialog as MuiDialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PropTypes from "prop-types";
import { useTheme } from "../../../hooks/useTheme";

const AppDialog = React.forwardRef(
  (
    {
      open,
      onClose,
      title,
      children,
      actions,
      maxWidth = "sm",
      fullWidth = true,
      showCloseButton = true,
      dividers = false,
      disableBackdropClick = false,
      disableEscapeKeyDown = false,
      sx = {},
      titleSx = {},
      contentSx = {},
      actionsSx = {},
      ...restProps
    },
    ref,
  ) => {
    const { colors } = useTheme();

    const handleClose = (event, reason) => {
      if (disableBackdropClick && reason === "backdropClick") {
        return;
      }
      if (disableEscapeKeyDown && reason === "escapeKeyDown") {
        return;
      }
      onClose?.(event, reason);
    };

    const dialogPaperSx = {
      backgroundColor: "var(--color-primary-bg)" || colors.primary_bg || "#1f1f23",
      backgroundImage: "none",
      borderRadius: "12px",
      border: `1px solid ${colors.border_color || "rgba(255, 255, 255, 0.1)"}`,
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
      ...sx,
    };

    const titleStyles = {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "16px 24px",
      borderBottom: dividers
        ? `1px solid ${colors.border_color || "rgba(255, 255, 255, 0.1)"}`
        : "none",
      ...titleSx,
    };

    const contentStyles = {
      padding: "24px",
      color: "var(--color-primary-text)" || "#fff",
      ...contentSx,
    };

    const actionsStyles = {
      padding: "16px 24px",
      borderTop: dividers
        ? `1px solid ${colors.border_color || "rgba(255, 255, 255, 0.1)"}`
        : "none",
      gap: "12px",
      ...actionsSx,
    };

    return (
      <MuiDialog
        ref={ref}
        open={open}
        onClose={handleClose}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
        PaperProps={{
          sx: dialogPaperSx,
        }}
        {...restProps}
      >
        {title && (
          <DialogTitle sx={titleStyles} component="div">
            <Typography
              variant="h6"
              component="span"
              sx={{
                color: "var(--color-primary-text)" || "#fff",
                fontWeight: 600,
                fontSize: "1.125rem",
              }}
            >
              {title}
            </Typography>
            {showCloseButton && (
              <IconButton
                aria-label="close"
                onClick={(e) => handleClose(e, "closeButton")}
                sx={{
                  color: "var(--color-secondary-text)" || "#9ca3af",
                  marginRight: "-8px",
                  "&:hover": {
                    color: "var(--color-primary-text)" || "#fff",
                    backgroundColor: "var(--color-hover-bg)" || "rgba(255, 255, 255, 0.08)",
                  },
                }}
              >
                <CloseIcon />
              </IconButton>
            )}
          </DialogTitle>
        )}

        <DialogContent sx={contentStyles} dividers={dividers}>
          {children}
        </DialogContent>

        {actions && <DialogActions sx={actionsStyles}>{actions}</DialogActions>}
      </MuiDialog>
    );
  },
);

AppDialog.displayName = "AppDialog";

AppDialog.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func,

  title: PropTypes.node,

  children: PropTypes.node,

  actions: PropTypes.node,

  maxWidth: PropTypes.oneOf(["xs", "sm", "md", "lg", "xl", false]),

  fullWidth: PropTypes.bool,

  showCloseButton: PropTypes.bool,

  dividers: PropTypes.bool,

  disableBackdropClick: PropTypes.bool,

  disableEscapeKeyDown: PropTypes.bool,

  sx: PropTypes.object,

  titleSx: PropTypes.object,

  contentSx: PropTypes.object,

  actionsSx: PropTypes.object,
};

export default AppDialog;
