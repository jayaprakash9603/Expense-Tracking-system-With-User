import React from "react";
import { useTheme } from "../../hooks/useTheme";
import { DashboardProvider } from "./DashboardProvider";
import DashboardContent from "./DashboardContent";
import "./ExpenseDashboard.css";

export default function ExpenseDashboard() {
  const { colors } = useTheme();

  return (
    <DashboardProvider>
      <div style={{ backgroundColor: "var(--color-primary-bg)" }}>
        <DashboardContent />
      </div>
    </DashboardProvider>
  );
}
