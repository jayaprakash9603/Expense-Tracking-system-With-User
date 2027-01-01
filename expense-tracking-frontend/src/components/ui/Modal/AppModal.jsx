import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Fade,
  Backdrop,
  Divider,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { useTheme } from "../../../hooks/useTheme";

const AppModal = forwardRef(function AppModal(
  {

    open,
    onClose,
    children,

    title,
    subtitle,
    headerIcon,
    showCloseButton = true,
    hideHeader = false,

    footer,
    footerAlign = "right",

    size = "md",
    maxHeight = "90vh",

    disableBackdropClick = false,
    disableEscapeKeyDown = false,
    keepMounted = false,

    TransitionComponent = Fade,
    transitionDuration = 300,

    sx,
    contentSx,
    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const sizeConfig = {
    sm: { width: 400, minWidth: 300 },
    md: { width: 600, minWidth: 400 },
    lg: { width: 800, minWidth: 600 },
    xl: { width: 1000, minWidth: 800 },
    fullWidth: { width: "95%", maxWidth: 1200, minWidth: 300 },
  };

  const dimensions = sizeConfig[size] || sizeConfig.md;

  const handleClose = (event, reason) => {
    if (disableBackdropClick && reason === "backdropClick") {
      return;
    }
    if (disableEscapeKeyDown && reason === "escapeKeyDown") {
      return;
    }
    onClose?.(event, reason);
  };

  const footerAlignStyles = {
    left: { justifyContent: "flex-start" },
    center: { justifyContent: "center" },
    right: { justifyContent: "flex-end" },
    "space-between": { justifyContent: "space-between" },
  };

  return (
    <Modal
      ref={ref}
      open={open}
      onClose={handleClose}
      keepMounted={keepMounted}
      closeAfterTransition
      slots={{ backdrop: Backdrop }}
      slotProps={{
        backdrop: {
          timeout: transitionDuration,
          sx: {
            backgroundColor: colors.modal_overlay || "rgba(0, 0, 0, 0.7)",
          },
        },
      }}
      sx={sx}
      {...rest}
    >
      <TransitionComponent in={open} timeout={transitionDuration}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: dimensions.width,
            minWidth: dimensions.minWidth,
            maxWidth: dimensions.maxWidth || dimensions.width,
            maxHeight: maxHeight,
            backgroundColor: "var(--color-primary-bg)" || colors.secondary_bg,
            color: "var(--color-primary-text)",
            borderRadius: 3,
            boxShadow: 24,
            outline: "none",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >

          {!hideHeader && (title || showCloseButton) && (
            <>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 2.5,
                  pb: 2,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  {headerIcon && (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        color: "var(--color-primary-accent)",
                      }}
                    >
                      {headerIcon}
                    </Box>
                  )}
                  <Box>
                    {title && (
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          color: "var(--color-primary-text)",
                          lineHeight: 1.3,
                        }}
                      >
                        {title}
                      </Typography>
                    )}
                    {subtitle && (
                      <Typography
                        variant="body2"
                        sx={{
                          color: "var(--color-secondary-text)",
                          mt: 0.25,
                        }}
                      >
                        {subtitle}
                      </Typography>
                    )}
                  </Box>
                </Box>

                {showCloseButton && (
                  <IconButton
                    onClick={(e) => onClose?.(e, "closeButton")}
                    size="small"
                    sx={{
                      color: "var(--color-secondary-text)",
                      "&:hover": {
                        backgroundColor: "var(--color-hover-bg)",
                        color: "var(--color-primary-text)",
                      },
                    }}
                  >
                    <CloseIcon />
                  </IconButton>
                )}
              </Box>
              <Divider sx={{ borderColor: "var(--color-border-color)" }} />
            </>
          )}

          <Box
            sx={{
              flex: 1,
              overflow: "auto",
              p: 2.5,
              ...contentSx,
            }}
          >
            {children}
          </Box>

          {footer && (
            <>
              <Divider sx={{ borderColor: "var(--color-border-color)" }} />
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  p: 2,
                  ...footerAlignStyles[footerAlign],
                }}
              >
                {footer}
              </Box>
            </>
          )}
        </Box>
      </TransitionComponent>
    </Modal>
  );
});

AppModal.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func.isRequired,

  children: PropTypes.node,

  title: PropTypes.node,

  subtitle: PropTypes.string,

  headerIcon: PropTypes.node,

  showCloseButton: PropTypes.bool,

  hideHeader: PropTypes.bool,

  footer: PropTypes.node,

  footerAlign: PropTypes.oneOf(["left", "center", "right", "space-between"]),

  size: PropTypes.oneOf(["sm", "md", "lg", "xl", "fullWidth"]),

  maxHeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),

  disableBackdropClick: PropTypes.bool,

  disableEscapeKeyDown: PropTypes.bool,

  keepMounted: PropTypes.bool,

  TransitionComponent: PropTypes.elementType,

  transitionDuration: PropTypes.number,

  sx: PropTypes.object,

  contentSx: PropTypes.object,
};

export default AppModal;
