import React from "react";
import { useTheme } from "../../../hooks/useTheme";

const StatCard = ({ label, value, growth = null, color = null, icon = null }) => {
  const { colors } = useTheme();

  const isPositiveGrowth = growth && growth.startsWith("+");
  const isNegativeGrowth = growth && growth.startsWith("-");

  return (
    <div
      className="p-4 rounded-lg"
      style={{ backgroundColor: "var(--color-primary-bg)" }}
    >
      <div className="flex justify-between items-start mb-2">
        <p
          className="text-sm"
          style={{ color: "var(--color-secondary-text)" }}
        >
          {label}
        </p>
        {icon && <div style={{ color: "var(--color-primary-accent)" }}>{icon}</div>}
      </div>
      <p
        className="text-2xl font-bold"
        style={{ color: color || colors.primary_text }}
      >
        {value}
      </p>
      {growth && (
        <p
          className="text-sm mt-1"
          style={{
            color: isPositiveGrowth
              ? "#4caf50"
              : isNegativeGrowth
              ? "#f44336"
              : colors.secondary_text,
          }}
        >
          {growth}
        </p>
      )}
    </div>
  );
};

export default StatCard;
