import { useCallback, useEffect, useState } from "react";
import { expenseApi } from "@/infrastructure/api/expenseApi";

/**
 * Loads the detailed expense view (category/payment stats, occurrences, linked budgets).
 * Kept local to the page so the shared expenses reducer (used by the edit form) is untouched.
 */
export function useExpenseDetailView(id) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    if (!id) return;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { data, error } = await expenseApi.getById(id);
    setState({ data: data ?? null, loading: false, error: error?.message ?? null });
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}

export default useExpenseDetailView;
