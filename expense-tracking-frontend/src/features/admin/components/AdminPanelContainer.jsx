import React from "react";
import { useTheme } from "../../../hooks/useTheme";
import "../styles/AdminPanel.css";

const AdminPanelContainer = ({ children, className = "", style = {} }) => {
  const { colors } = useTheme();

  return (
    <div
      className={`admin-panel-container ${className}`}
      style={{
        backgroundColor: "var(--color-secondary-bg)",
        color: "var(--color-primary-text)",
        border: "1px solid var(--color-border-color)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export default AdminPanelContainer;
