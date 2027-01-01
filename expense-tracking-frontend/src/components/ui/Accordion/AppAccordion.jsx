import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { useTheme } from "../../../hooks/useTheme";

const AppAccordion = forwardRef(function AppAccordion(
  {

    summary,
    summaryComponent,
    children,
    expandIcon,

    expanded,
    defaultExpanded = false,
    onChange,
    disabled = false,

    variant = "rounded",
    elevation = 0,
    disableGutters = false,
    summaryProps = {},
    detailsProps = {},

    sx,
    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const getVariantStyles = () => {
    const baseStyles = {
      backgroundColor: "var(--color-secondary-bg)",
      color: "var(--color-primary-text)",
      "&:before": {
        display: "none",
      },
      "&.Mui-expanded": {
        margin: 0,
      },
    };

    switch (variant) {
      case "square":
        return {
          ...baseStyles,
          borderRadius: 0,
        };
      case "outlined":
        return {
          ...baseStyles,
          borderRadius: 2,
          border: "1px solid var(--color-border-color)",
          boxShadow: "none",
        };
      case "rounded":
      default:
        return {
          ...baseStyles,
          borderRadius: 2,
          boxShadow:
            elevation > 0
              ? `0 ${elevation * 2}px ${elevation * 4}px rgba(0,0,0,0.1)`
              : "none",
        };
    }
  };

  const getSummaryStyles = () => ({
    backgroundColor: colors.tertiary_bg,
    color: "var(--color-primary-text)",
    minHeight: 56,
    "&.Mui-expanded": {
      minHeight: 56,
    },
    "&:hover": {
      backgroundColor: "var(--color-hover-bg)",
    },
    "& .MuiAccordionSummary-content": {
      margin: "12px 0",
      "&.Mui-expanded": {
        margin: "12px 0",
      },
    },
    "& .MuiAccordionSummary-expandIconWrapper": {
      color: "var(--color-primary-accent)",
    },
    ...summaryProps.sx,
  });

  const getDetailsStyles = () => ({
    backgroundColor: "var(--color-secondary-bg)",
    color: "var(--color-primary-text)",
    padding: 2,
    borderTop: `1px solid ${colors.border_color}`,
    ...detailsProps.sx,
  });

  const renderSummary = () => {
    if (summaryComponent) {
      return summaryComponent;
    }
    if (typeof summary === "string") {
      return (
        <Typography sx={{ color: "var(--color-primary-text)", fontWeight: 500 }}>
          {summary}
        </Typography>
      );
    }
    return summary;
  };

  return (
    <Accordion
      ref={ref}
      expanded={expanded}
      defaultExpanded={defaultExpanded}
      onChange={onChange}
      disabled={disabled}
      disableGutters={disableGutters}
      elevation={elevation}
      sx={{
        ...getVariantStyles(),
        ...sx,
      }}
      {...rest}
    >
      <AccordionSummary
        expandIcon={expandIcon || <ExpandMoreIcon />}
        {...summaryProps}
        sx={getSummaryStyles()}
      >
        {renderSummary()}
      </AccordionSummary>
      <AccordionDetails {...detailsProps} sx={getDetailsStyles()}>
        {children}
      </AccordionDetails>
    </Accordion>
  );
});

AppAccordion.propTypes = {

  summary: PropTypes.node,

  summaryComponent: PropTypes.node,

  children: PropTypes.node.isRequired,

  expandIcon: PropTypes.node,

  expanded: PropTypes.bool,

  defaultExpanded: PropTypes.bool,

  onChange: PropTypes.func,

  disabled: PropTypes.bool,

  variant: PropTypes.oneOf(["rounded", "square", "outlined"]),

  elevation: PropTypes.number,

  disableGutters: PropTypes.bool,

  summaryProps: PropTypes.object,

  detailsProps: PropTypes.object,

  sx: PropTypes.object,
};

export default AppAccordion;
