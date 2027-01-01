import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPreviousExpenses } from "../../../Redux/Expenses/expense.action";

const usePreviousExpense = (
  name,
  date,
  friendId = "",
  minNameLength = 2,
  debounceDelay = 500
) => {
  const dispatch = useDispatch();
  const [previousExpense, setPreviousExpense] = useState(null);
  const [loadingPreviousExpense, setLoadingPreviousExpense] = useState(false);

  const { previousExpenses: previousExpenseFromRedux } = useSelector(
    (state) => state.expenses || {}
  );

  useEffect(() => {
    const timer = setTimeout(() => {

      if (!name?.trim() || name.trim().length < minNameLength) {
        setPreviousExpense(null);
        return;
      }

      if (!date) {
        setPreviousExpense(null);
        return;
      }

      setLoadingPreviousExpense(true);
      dispatch(
        fetchPreviousExpenses(name.trim(), date, friendId || "")
      ).finally(() => {
        setLoadingPreviousExpense(false);
      });
    }, debounceDelay);

    return () => clearTimeout(timer);
  }, [name, date, dispatch, friendId, minNameLength, debounceDelay]);

  useEffect(() => {
    if (previousExpenseFromRedux) {
      setPreviousExpense(previousExpenseFromRedux);
    } else {
      setPreviousExpense(null);
    }
  }, [previousExpenseFromRedux]);

  return {
    previousExpense,
    loadingPreviousExpense,
  };
};

export default usePreviousExpense;
