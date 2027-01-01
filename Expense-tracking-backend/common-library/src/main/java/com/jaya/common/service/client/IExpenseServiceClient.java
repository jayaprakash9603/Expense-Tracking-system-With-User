package com.jaya.common.service.client;

import com.jaya.common.dto.ExpenseDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public interface IExpenseServiceClient {

    ExpenseDTO save(ExpenseDTO expense);

    ExpenseDTO getExpenseById(Integer expenseId, Integer userId);

    List<ExpenseDTO> findByUserIdAndDateBetweenAndIncludeInBudgetTrue(
            LocalDate startDate, LocalDate endDate, Integer userId);

    List<ExpenseDTO> getAllExpenses(Integer userId);

    List<ExpenseDTO> getAllExpensesWithSort(Integer userId, String sort);

    List<ExpenseDTO> getExpensesByIds(Integer userId, Set<Integer> expenseIds);
}
