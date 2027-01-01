import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Drawer, Box, Typography, IconButton, Divider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useTheme } from "../../../hooks/useTheme";

const AppDrawer = forwardRef(function AppDrawer(
  {

    open = false,
    onClose,
    anchor = "right",
    children,

    title,
    subtitle,
    headerContent,
    headerActions,
    showCloseButton = true,
    showHeader = true,

    footer,
    showFooter = false,

    width = 400,
    maxWidth,
    showDivider = true,

    PaperProps,
    sx,
    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const scrollbarSx = {
    "&::-webkit-scrollbar": {
      width: "6px",
    },
    "&::-webkit-scrollbar-track": {
      background: "transparent",
    },
    "&::-webkit-scrollbar-thumb": {
      background: colors.border_color,
      borderRadius: "3px",
    },
    "&::-webkit-scrollbar-thumb:hover": {
      background: colors.secondary_text,
    },
  };

  return (
    <Drawer
      ref={ref}
      anchor={anchor}
      open={open}
      onClose={onClose}
      PaperProps={{
        ...PaperProps,
        sx: {
          width: { xs: "100%", sm: width },
          maxWidth: maxWidth || { xs: "100%", sm: width },
          backgroundColor: "var(--color-primary-bg)",
          color: "var(--color-primary-text)",
          display: "flex",
          flexDirection: "column",
          overflowX: "hidden",
          ...scrollbarSx,
          ...PaperProps?.sx,
        },
      }}
      sx={sx}
      {...rest}
    >

      {showHeader && (title || subtitle || headerContent) && (
        <>
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              p: 2,
              gap: 1,
              flexShrink: 0,
            }}
          >

            {headerContent || (
              <Box sx={{ flex: 1, minWidth: 0 }}>
                {title && (
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      fontSize: "1rem",
                      color: "var(--color-primary-text)",
                    }}
                  >
                    {title}
                  </Typography>
                )}
                {subtitle && (
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.75,
                      fontSize: "0.8rem",
                      color: "var(--color-secondary-text)",
                      mt: 0.25,
                    }}
                  >
                    {subtitle}
                  </Typography>
                )}
              </Box>
            )}

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              {headerActions}
              {showCloseButton && (
                <IconButton
                  onClick={onClose}
                  size="small"
                  sx={{
                    color: "var(--color-secondary-text)",
                    "&:hover": {
                      color: "var(--color-primary-text)",
                      backgroundColor: "var(--color-secondary-bg)",
                    },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          </Box>
          {showDivider && <Divider sx={{ borderColor: "var(--color-border-color)" }} />}
        </>
      )}

      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          ...scrollbarSx,
        }}
      >
        {children}
      </Box>

      {showFooter && footer && (
        <>
          <Divider sx={{ borderColor: "var(--color-border-color)" }} />
          <Box
            sx={{
              p: 2,
              flexShrink: 0,
              backgroundColor: "var(--color-secondary-bg)",
            }}
          >
            {footer}
          </Box>
        </>
      )}
    </Drawer>
  );
});

AppDrawer.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func.isRequired,

  anchor: PropTypes.oneOf(["left", "right"]),

  children: PropTypes.node,

  title: PropTypes.node,

  subtitle: PropTypes.node,

  headerContent: PropTypes.node,

  headerActions: PropTypes.node,

  showCloseButton: PropTypes.bool,

  showHeader: PropTypes.bool,

  footer: PropTypes.node,

  showFooter: PropTypes.bool,

  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),

  maxWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),

  showDivider: PropTypes.bool,

  PaperProps: PropTypes.object,

  sx: PropTypes.object,
};

export default AppDrawer;
