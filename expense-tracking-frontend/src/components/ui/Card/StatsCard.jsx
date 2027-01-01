import React from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import AppCard from "./AppCard";
import { useTheme } from "../../../hooks/useTheme";

const StatsCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  onClick,
  loading = false,
  sx = {},
  ...props
}) => {
  const { colors } = useTheme();

  const getTrendColor = () => {
    if (!trend) return colors.secondary_text;
    return trend.direction === "up"
      ? colors.success || "#22c55e"
      : trend.direction === "down"
        ? colors.error || "#ef4444"
        : colors.secondary_text;
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    return trend.direction === "up"
      ? "↑"
      : trend.direction === "down"
        ? "↓"
        : "";
  };

  return (
    <AppCard
      onClick={onClick}
      padding="default"
      sx={{
        minWidth: "200px",
        ...sx,
      }}
      {...props}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="body2"
            sx={{
              color: "var(--color-secondary-text)" || "#9ca3af",
              fontSize: "0.875rem",
              fontWeight: 500,
              marginBottom: "8px",
            }}
          >
            {title}
          </Typography>

          <Typography
            variant="h4"
            sx={{
              color: "var(--color-primary-text)" || "#fff",
              fontSize: "1.75rem",
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            {loading ? "..." : value}
          </Typography>

          {(subtitle || trend) && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                marginTop: "8px",
              }}
            >
              {subtitle && (
                <Typography
                  variant="caption"
                  sx={{
                    color: "var(--color-secondary-text)" || "#9ca3af",
                    fontSize: "0.75rem",
                  }}
                >
                  {subtitle}
                </Typography>
              )}

              {trend && (
                <Typography
                  variant="caption"
                  sx={{
                    color: getTrendColor(),
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: "2px",
                  }}
                >
                  {getTrendIcon()} {Math.abs(trend.value)}%
                </Typography>
              )}
            </Box>
          )}
        </Box>

        {icon && (
          <Box
            sx={{
              backgroundColor: "var(--color-hover-bg)" || "rgba(0, 218, 198, 0.1)",
              borderRadius: "10px",
              padding: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-primary-accent)" || "#00DAC6",
              "& .MuiSvgIcon-root": {
                fontSize: "24px",
              },
            }}
          >
            {icon}
          </Box>
        )}
      </Box>
    </AppCard>
  );
};

StatsCard.propTypes = {

  title: PropTypes.string.isRequired,

  value: PropTypes.node.isRequired,

  subtitle: PropTypes.string,

  icon: PropTypes.node,

  trend: PropTypes.shape({
    value: PropTypes.number.isRequired,
    direction: PropTypes.oneOf(["up", "down", "neutral"]).isRequired,
  }),

  onClick: PropTypes.func,

  loading: PropTypes.bool,

  sx: PropTypes.object,
};

export default StatsCard;
