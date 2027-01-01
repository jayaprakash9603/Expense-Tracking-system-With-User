import React, { useState, useCallback } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import AppAccordion from "./AppAccordion";
import { useTheme } from "../../../hooks/useTheme";

const AccordionGroup = ({

  items = [],

  expanded,
  defaultExpanded,
  onChange,
  exclusive = true,

  variant = "rounded",
  spacing = 1,
  dividers = false,

  sx,
  ...rest
}) => {
  const { colors } = useTheme();

  const [internalExpanded, setInternalExpanded] = useState(() => {
    if (defaultExpanded === undefined) {
      return exclusive ? null : [];
    }
    return exclusive
      ? defaultExpanded
      : Array.isArray(defaultExpanded)
        ? defaultExpanded
        : [defaultExpanded];
  });

  const isControlled = expanded !== undefined;
  const currentExpanded = isControlled ? expanded : internalExpanded;

  const isPanelExpanded = useCallback(
    (panelId) => {
      if (exclusive) {
        return currentExpanded === panelId;
      }
      return (
        Array.isArray(currentExpanded) && currentExpanded.includes(panelId)
      );
    },
    [currentExpanded, exclusive],
  );

  const handlePanelChange = useCallback(
    (panelId) => (event, isExpanded) => {
      let newExpanded;

      if (exclusive) {
        newExpanded = isExpanded ? panelId : null;
      } else {
        const currentArray = Array.isArray(currentExpanded)
          ? currentExpanded
          : [];
        newExpanded = isExpanded
          ? [...currentArray, panelId]
          : currentArray.filter((id) => id !== panelId);
      }

      if (!isControlled) {
        setInternalExpanded(newExpanded);
      }

      if (onChange) {
        onChange(panelId, isExpanded, newExpanded);
      }
    },
    [currentExpanded, exclusive, isControlled, onChange],
  );

  const containerStyles = {
    display: "flex",
    flexDirection: "column",
    gap: dividers ? 0 : spacing,
    ...sx,
  };

  return (
    <Box sx={containerStyles} {...rest}>
      {items.map((item, index) => {
        const {
          id,
          summary,
          summaryComponent,
          content,
          disabled,
          expandIcon,
          ...itemRest
        } = item;

        const panelId = id || `panel-${index}`;
        const isExpanded = isPanelExpanded(panelId);
        const isLast = index === items.length - 1;

        return (
          <AppAccordion
            key={panelId}
            expanded={isExpanded}
            onChange={handlePanelChange(panelId)}
            summary={summary}
            summaryComponent={summaryComponent}
            expandIcon={expandIcon}
            disabled={disabled}
            variant={variant}
            sx={{
              ...(dividers &&
                !isLast && {
                  borderBottom: `1px solid ${colors.border_color}`,
                  borderRadius:
                    index === 0 ? "8px 8px 0 0" : isLast ? "0 0 8px 8px" : 0,
                }),
              ...itemRest.sx,
            }}
            {...itemRest}
          >
            {content}
          </AppAccordion>
        );
      })}
    </Box>
  );
};

AccordionGroup.propTypes = {

  items: PropTypes.arrayOf(
    PropTypes.shape({

      id: PropTypes.string,

      summary: PropTypes.node,

      summaryComponent: PropTypes.node,

      content: PropTypes.node.isRequired,

      disabled: PropTypes.bool,

      expandIcon: PropTypes.node,
    }),
  ).isRequired,

  expanded: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string),
  ]),

  defaultExpanded: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string),
  ]),

  onChange: PropTypes.func,

  exclusive: PropTypes.bool,

  variant: PropTypes.oneOf(["rounded", "square", "outlined"]),

  spacing: PropTypes.number,

  dividers: PropTypes.bool,

  sx: PropTypes.object,
};

export default AccordionGroup;
