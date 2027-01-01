import React from "react";
import { useTheme } from "../../../hooks/useTheme";

const SectionCard = ({ title, children, actions = null, className = "" }) => {
  const { colors } = useTheme();

  return (
    <div
      className={`p-6 rounded-lg mb-6 ${className}`}
      style={{ backgroundColor: "var(--color-primary-bg)" }}
    >
      {title && (
        <div className="flex justify-between items-center mb-4">
          <h3
            className="text-xl font-semibold"
            style={{ color: "var(--color-primary-text)" }}
          >
            {title}
          </h3>
          {actions && <div>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default SectionCard;
