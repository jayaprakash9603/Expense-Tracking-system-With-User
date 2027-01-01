import React from "react";
import PropTypes from "prop-types";
import AppChip from "./AppChip";
import { useTheme } from "../../../hooks/useTheme";

const CategoryChip = ({
  label,
  categoryColor,
  size = "small",
  variant = "outlined",
  onClick,
  onDelete,
  ...props
}) => {
  const { colors } = useTheme();

  const customSx = categoryColor
    ? {
        borderColor: categoryColor,
        color: categoryColor,
        backgroundColor: variant === "filled" ? categoryColor : "transparent",
        ...(variant === "filled" && {
          color: "#fff",
        }),
      }
    : {};

  return (
    <AppChip
      label={label}
      color="default"
      size={size}
      variant={variant}
      onClick={onClick}
      onDelete={onDelete}
      sx={{
        borderRadius: "16px",
        ...customSx,
      }}
      {...props}
    />
  );
};

CategoryChip.propTypes = {

  label: PropTypes.node.isRequired,

  categoryColor: PropTypes.string,

  size: PropTypes.oneOf(["small", "medium", "large"]),

  variant: PropTypes.oneOf(["filled", "outlined"]),

  onClick: PropTypes.func,

  onDelete: PropTypes.func,
};

export default CategoryChip;
