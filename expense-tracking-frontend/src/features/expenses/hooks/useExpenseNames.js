import { useState, useEffect, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getExpensesSuggestions } from "../../../Redux/Expenses/expense.action";
import {
  deduplicateNames,
  getSuggestions,
} from "../../../utils/domain/nameUtils";

const useExpenseNames = (
  friendId = "",
  autofetch = true,
  maxSuggestions = 50
) => {
  const dispatch = useDispatch();
  const [hasFetched, setHasFetched] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const {
    topExpenses = [],
    loading: apiLoading,
    error: apiError,
  } = useSelector((state) => state.expenses || {});

  const fetchNames = useCallback(() => {
    if (!hasFetched) {
      dispatch(
        getExpensesSuggestions({
          topN: 500,
          targetId: friendId || "",
        }),
      );
      setHasFetched(true);
    }
  }, [dispatch, friendId, hasFetched]);

  const refetch = useCallback(() => {
    setHasFetched(false);
    dispatch(
      getExpensesSuggestions({
        topN: 500,
        targetId: friendId || "",
      }),
    );
    setHasFetched(true);
  }, [dispatch, friendId]);

  useEffect(() => {
    setHasFetched(false);
  }, [friendId]);

  useEffect(() => {
    if (autofetch && !hasFetched) {
      fetchNames();
    }
  }, [autofetch, fetchNames, hasFetched]);

  const allNames = useMemo(() => {
    if (!Array.isArray(topExpenses)) return [];

    const extracted = topExpenses
      .map((item) => {
        if (typeof item === "string") {
          return item;
        } else if (item && typeof item === "object") {
          return item.name || item.expenseName || item.billName || "";
        }
        return "";
      })
      .filter((name) => name && name.trim() !== "");

    return deduplicateNames(extracted);
  }, [topExpenses]);

  const filteredSuggestions = useMemo(() => {
    return getSuggestions(allNames, inputValue, maxSuggestions);
  }, [allNames, inputValue, maxSuggestions]);

  const handleInputChange = useCallback((value) => {
    setInputValue(value || "");
  }, []);

  const fetchIfNeeded = useCallback(() => {
    if (!hasFetched) {
      fetchNames();
    }
  }, [hasFetched, fetchNames]);

  return {

    names: allNames,
    suggestions: filteredSuggestions,

    loading: apiLoading && !hasFetched,
    error: apiError,
    hasFetched,
    inputValue,

    setInputValue: handleInputChange,
    fetchNames: fetchIfNeeded,
    refetch,
  };
};

export default useExpenseNames;
