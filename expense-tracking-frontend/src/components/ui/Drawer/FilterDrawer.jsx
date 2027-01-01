import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import { Box, Typography, Button, Badge, Divider } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import AppDrawer from "./AppDrawer";
import { useTheme } from "../../../hooks/useTheme";

const FilterDrawer = forwardRef(function FilterDrawer(
  {

    open = false,
    onClose,
    children,

    title = "Filters",
    subtitle = "Refine your results",
    activeFilterCount = 0,

    onApply,
    onReset,
    applyLabel = "Apply Filters",
    resetLabel = "Reset",
    showApply = true,
    showReset = true,
    applyDisabled = false,

    width = 360,

    ...rest
  },
  ref,
) {
  const { colors, mode } = useTheme();

  const brandBg = colors.secondary_accent || colors.primary_accent || "#00DAC6";
  const brandText = mode === "dark" ? "#0f0f0f" : "#ffffff";

  const headerContent = (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}>
      <Badge
        badgeContent={activeFilterCount}
        color="primary"
        sx={{
          "& .MuiBadge-badge": {
            backgroundColor: brandBg,
            color: brandText,
            fontWeight: 600,
            fontSize: "0.7rem",
          },
        }}
      >
        <FilterListIcon sx={{ color: "var(--color-primary-text)", fontSize: 24 }} />
      </Badge>
      <Box>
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
        {subtitle && (
          <Typography
            variant="body2"
            sx={{
              opacity: 0.75,
              fontSize: "0.75rem",
              color: "var(--color-secondary-text)",
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );

  const footer = (
    <Box
      sx={{
        display: "flex",
        gap: 1.5,
        justifyContent: "flex-end",
      }}
    >
      {showReset && (
        <Button
          variant="outlined"
          onClick={onReset}
          startIcon={<RestartAltIcon />}
          sx={{
            color: "var(--color-secondary-text)",
            borderColor: "var(--color-border-color)",
            "&:hover": {
              borderColor: colors.primary_text,
              color: "var(--color-primary-text)",
              backgroundColor: "transparent",
            },
          }}
        >
          {resetLabel}
        </Button>
      )}
      {showApply && (
        <Button
          variant="contained"
          onClick={onApply}
          disabled={applyDisabled}
          sx={{
            backgroundColor: brandBg,
            color: brandText,
            fontWeight: 600,
            "&:hover": {
              backgroundColor: brandBg,
              filter: "brightness(0.9)",
            },
            "&:disabled": {
              backgroundColor: colors.border_color,
              color: "var(--color-secondary-text)",
            },
          }}
        >
          {applyLabel}
        </Button>
      )}
    </Box>
  );

  return (
    <AppDrawer
      ref={ref}
      open={open}
      onClose={onClose}
      anchor="left"
      width={width}
      headerContent={headerContent}
      footer={footer}
      showFooter={showApply || showReset}
      {...rest}
    >
      <Box sx={{ p: 2 }}>{children}</Box>
    </AppDrawer>
  );
});

export const FilterSection = ({
  label,
  helperText,
  children,
  first = false,
  divider = true,
}) => {
  const { colors } = useTheme();

  return (
    <Box sx={{ mt: first ? 0 : 2.5 }}>
      <Box sx={{ mb: 1.5 }}>
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 600,
            color: "var(--color-primary-text)",
            fontSize: "0.85rem",
          }}
        >
          {label}
        </Typography>
        {helperText && (
          <Typography
            variant="caption"
            sx={{
              opacity: 0.7,
              color: "var(--color-secondary-text)",
              fontSize: "0.7rem",
            }}
          >
            {helperText}
          </Typography>
        )}
      </Box>
      {children}
      {divider && (
        <Divider sx={{ mt: 2.5, borderColor: "var(--color-border-color)" }} />
      )}
    </Box>
  );
};

FilterSection.propTypes = {

  label: PropTypes.string.isRequired,

  helperText: PropTypes.string,

  children: PropTypes.node,

  first: PropTypes.bool,

  divider: PropTypes.bool,
};

FilterDrawer.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func.isRequired,

  children: PropTypes.node,

  title: PropTypes.string,

  subtitle: PropTypes.string,

  activeFilterCount: PropTypes.number,

  onApply: PropTypes.func,

  onReset: PropTypes.func,

  applyLabel: PropTypes.string,

  resetLabel: PropTypes.string,

  showApply: PropTypes.bool,

  showReset: PropTypes.bool,

  applyDisabled: PropTypes.bool,

  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

export default FilterDrawer;
