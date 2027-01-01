import { useEffect, useState } from "react";
import { expenseApi } from "@/infrastructure/api/expenseApi";

export function useExpenseSummary(refreshKey = 0) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    expenseApi.getSummary().then(({ data: result, error }) => {
      if (cancelled) return;
      setData(error ? null : result);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return { data, loading };
}

export default useExpenseSummary;
