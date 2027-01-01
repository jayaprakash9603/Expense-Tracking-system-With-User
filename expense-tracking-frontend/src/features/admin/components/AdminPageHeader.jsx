import React from "react";
import { useTheme } from "../../../hooks/useTheme";

const AdminPageHeader = ({ title, description, actions = null }) => {
  const { colors } = useTheme();

  return (
    <div className="mb-6 flex justify-between items-center">
      <div>
        <h1
          className="text-3xl font-bold mb-2"
          style={{ color: "var(--color-primary-text)" }}
        >
          {title}
        </h1>
        {description && (
          <p style={{ color: "var(--color-secondary-text)" }}>
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
};

export default AdminPageHeader;
