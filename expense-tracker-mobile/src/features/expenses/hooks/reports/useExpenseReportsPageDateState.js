import { useCallback, useMemo, useState } from "react";
import { getTimeframeDateRange } from "@/shared/utils/chart/timeframeResolver";
import { toYmd } from "@/features/expenses/utils/expenseReportsPageDateUtils";
import { DEFAULT_REPORT_TIMEFRAME } from "@/shared/constants/reportFilters";

export function useExpenseReportsPageDateState() {
  const [isCustomRange, setIsCustomRange] = useState(false);
  const [fromDate, setFromDate] = useState(() => toYmd(getTimeframeDateRange(DEFAULT_REPORT_TIMEFRAME).start));
  const [toDate, setToDate] = useState(() => toYmd(getTimeframeDateRange(DEFAULT_REPORT_TIMEFRAME).end));

  const handleDateApply = useCallback(({ fromDate: from, toDate: to }) => {
    setFromDate(from);
    setToDate(to);
    setIsCustomRange(true);
  }, []);

  const handleDateReset = useCallback(() => {
    setIsCustomRange(false);
    const { start, end } = getTimeframeDateRange(DEFAULT_REPORT_TIMEFRAME);
    setFromDate(toYmd(start));
    setToDate(toYmd(end));
  }, []);

  const dateRangeProps = useMemo(
    () => ({
      fromDate,
      toDate,
      onApply: handleDateApply,
      onReset: handleDateReset,
    }),
    [fromDate, toDate, handleDateApply, handleDateReset],
  );

  return {
    isCustomRange,
    fromDate,
    toDate,
    dateRangeProps,
  };
}
