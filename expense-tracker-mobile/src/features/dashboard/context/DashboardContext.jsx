import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import { DEFAULT_REPORT_TIMEFRAME } from "@/shared/constants/reportFilters";
import { useDashboardFetch } from "@/features/dashboard/hooks/data/useDashboardFetch";
import { useApplicationOverview } from "@/features/dashboard/hooks/data/useApplicationOverview";
import { useExpenseSummary } from "@/features/dashboard/hooks/data/useExpenseSummary";

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [categoryTimeframe, setCategoryTimeframe] = useState(DEFAULT_REPORT_TIMEFRAME);
  const [categoryFlowType, setCategoryFlowType] = useState("loss");
  const [spendingTimeframe, setSpendingTimeframe] = useState("this_year");
  const [spendingType, setSpendingType] = useState("loss");
  const [paymentMethodsTimeframe, setPaymentMethodsTimeframe] = useState(DEFAULT_REPORT_TIMEFRAME);
  const [paymentMethodsFlowType, setPaymentMethodsFlowType] = useState("loss");
  const [refreshKey, setRefreshKey] = useState(0);

  const forceRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useDashboardFetch(refreshKey, {
    spendingTimeframe,
    spendingType,
    categoryTimeframe,
    categoryFlowType,
    paymentMethodsTimeframe,
    paymentMethodsFlowType,
  });
  const { data: overviewData, loading: overviewLoading } = useApplicationOverview(refreshKey);
  const { data: summaryData, loading: summaryLoading } = useExpenseSummary(refreshKey);

  const value = useMemo(() => ({
    categoryTimeframe,
    setCategoryTimeframe,
    categoryFlowType,
    setCategoryFlowType,
    spendingTimeframe,
    setSpendingTimeframe,
    spendingType,
    setSpendingType,
    paymentMethodsTimeframe,
    setPaymentMethodsTimeframe,
    paymentMethodsFlowType,
    setPaymentMethodsFlowType,
    refreshKey,
    forceRefresh,
    overviewData,
    overviewLoading,
    summaryData,
    summaryLoading,
  }), [
    categoryTimeframe, categoryFlowType,
    spendingTimeframe, spendingType,
    paymentMethodsTimeframe, paymentMethodsFlowType,
    refreshKey, forceRefresh, overviewData, overviewLoading, summaryData, summaryLoading,
  ]);

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboardContext() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboardContext must be used within DashboardProvider");
  return ctx;
}
