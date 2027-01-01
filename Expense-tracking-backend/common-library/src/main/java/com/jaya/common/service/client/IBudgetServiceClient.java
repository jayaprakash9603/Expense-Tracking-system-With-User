package com.jaya.common.service.client;

import com.jaya.common.dto.BudgetDTO;

import java.util.List;

public interface IBudgetServiceClient {

    BudgetDTO getBudgetById(Integer budgetId, Integer userId);

    BudgetDTO save(BudgetDTO budget);

    List<BudgetDTO> getAllBudgetForUser(Integer userId);
}
