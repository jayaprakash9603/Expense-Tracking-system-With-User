import { useMemo } from "react";
import { fetchCategoriesSummary } from "../../../utils/api/Api";
import { assembleCategoryReport } from "../../../utils/data/categoryReportData";
import useReportData from "../../reports/hooks/useReportData";

export default function useCategoryReportData({
  friendId,
  initialTimeframe = "month",
  initialFlowType = "all",
  skip = false,
}) {

  const {
    timeframe,
    flowType,
    setTimeframe,
    setFlowType,
    dateRange,
    setCustomDateRange,
    resetDateRange,
    isCustomRange,
    loading,
    error,
    data,
    refresh,
  } = useReportData({
    fetchFn: fetchCategoriesSummary,
    transformFn: assembleCategoryReport,
    friendId,
    initialTimeframe,
    initialFlowType,
    skip,
  });

  const categories = useMemo(() => data?.categories || [], [data]);
  const dailySpending = useMemo(() => data?.dailySpending || [], [data]);
  const monthlyTrends = useMemo(() => data?.monthlyTrends || [], [data]);

  return {
    timeframe,
    flowType,
    setTimeframe,
    setFlowType,
    dateRange,
    setCustomDateRange,
    resetDateRange,
    isCustomRange,
    loading,
    error,
    categories,
    dailySpending,
    monthlyTrends,
    refresh,
  };
}
