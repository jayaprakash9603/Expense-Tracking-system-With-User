import React from "react";
import PropTypes from "prop-types";
import AppChip from "./AppChip";

const StatusChip = ({
  status = "default",
  label,
  size = "small",
  variant = "filled",
  ...props
}) => {

  const statusColorMap = {
    success: "success",
    completed: "success",
    active: "success",
    approved: "success",
    paid: "success",
    warning: "warning",
    pending: "warning",
    inProgress: "warning",
    "in-progress": "warning",
    partial: "warning",
    error: "error",
    failed: "error",
    rejected: "error",
    overdue: "error",
    exceeded: "error",
    cancelled: "error",
    info: "info",
    new: "info",
    draft: "info",
    default: "default",
    inactive: "default",
  };

  const color = statusColorMap[status] || statusColorMap.default;

  return (
    <AppChip
      label={label}
      color={color}
      size={size}
      variant={variant}
      {...props}
    />
  );
};

StatusChip.propTypes = {

  status: PropTypes.oneOf([
    "success",
    "completed",
    "active",
    "approved",
    "paid",
    "warning",
    "pending",
    "inProgress",
    "in-progress",
    "partial",
    "error",
    "failed",
    "rejected",
    "overdue",
    "exceeded",
    "cancelled",
    "info",
    "new",
    "draft",
    "default",
    "inactive",
  ]),

  label: PropTypes.node.isRequired,

  size: PropTypes.oneOf(["small", "medium", "large"]),

  variant: PropTypes.oneOf(["filled", "outlined"]),
};

export default StatusChip;
