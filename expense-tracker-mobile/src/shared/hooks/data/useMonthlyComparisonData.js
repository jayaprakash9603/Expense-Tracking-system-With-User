import { useEffect, useState } from "react";
import { expenseApi } from "@/infrastructure/api/expenseApi";

const MIN_YEAR = 2000;
const MONTH_COUNT = 12;

function toMonthlyValues(payload) {
  const values = payload?.datasets?.[0]?.data;
  if (!Array.isArray(values)) return new Array(MONTH_COUNT).fill(0);
  return Array.from({ length: MONTH_COUNT }, (_, index) => Number(values[index]) || 0);
}

export function useMonthlyComparisonData() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [totals, setTotals] = useState(() => new Array(MONTH_COUNT).fill(0));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    expenseApi.getMonthlyTotals({ year }).then(({ data, error: apiError }) => {
      if (!active) return;
      setTotals(apiError ? new Array(MONTH_COUNT).fill(0) : toMonthlyValues(data));
      setError(apiError);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [year]);

  return {
    year,
    totals,
    loading,
    error,
    canGoPrev: year > MIN_YEAR,
    canGoNext: year < currentYear,
    goToPrevYear: () => setYear((y) => Math.max(MIN_YEAR, y - 1)),
    goToNextYear: () => setYear((y) => Math.min(currentYear, y + 1)),
  };
}

export default useMonthlyComparisonData;
