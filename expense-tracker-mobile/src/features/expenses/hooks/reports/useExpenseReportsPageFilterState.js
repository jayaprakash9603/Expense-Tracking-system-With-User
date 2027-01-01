import { useState } from "react";
import { DEFAULT_EXPENSE_REPORT_VIEW_FILTERS } from "@/features/expenses/constants/expenseReportViewFilterDefaults";
import { DEFAULT_REPORT_TIMEFRAME } from "@/shared/constants/reportFilters";

export function useExpenseReportsPageFilterState() {
  const [dailyTimeframe, setDailyTimeframe] = useState(DEFAULT_REPORT_TIMEFRAME);
  const [dailyFlowType, setDailyFlowType] = useState("all");
  const [categoryTimeframe, setCategoryTimeframe] = useState(DEFAULT_REPORT_TIMEFRAME);
  const [categoryFlowType, setCategoryFlowType] = useState("all");
  const [paymentTimeframe, setPaymentTimeframe] = useState(DEFAULT_REPORT_TIMEFRAME);
  const [paymentFlowType, setPaymentFlowType] = useState("all");
  const [viewFilters, setViewFilters] = useState(() => ({ ...DEFAULT_EXPENSE_REPORT_VIEW_FILTERS }));

  return {
    dailyTimeframe,
    setDailyTimeframe,
    dailyFlowType,
    setDailyFlowType,
    categoryTimeframe,
    setCategoryTimeframe,
    categoryFlowType,
    setCategoryFlowType,
    paymentTimeframe,
    setPaymentTimeframe,
    paymentFlowType,
    setPaymentFlowType,
    viewFilters,
    setViewFilters,
  };
}
