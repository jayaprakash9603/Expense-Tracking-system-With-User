import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { getExpensesAction, createExpenseAction } from "../../../Redux/Expenses/expense.action";

export const useExpenses = () => {
  const dispatch = useDispatch();

  const fetchExpenses = useCallback(
    (sortOrder = "desc", targetId) =>
      dispatch(getExpensesAction(sortOrder, targetId)),
    [dispatch],
  );

  const addExpense = useCallback(
    (expenseData, targetId) =>
      dispatch(createExpenseAction(expenseData, targetId)),
    [dispatch],
  );

  return { fetchExpenses, addExpense };
};

export default useExpenses;
