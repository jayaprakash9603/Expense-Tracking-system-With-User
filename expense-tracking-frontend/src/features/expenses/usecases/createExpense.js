export const createExpense = async (repo, expense, targetId) => {
  if (!repo || typeof repo.create !== "function") {
    throw new Error("createExpense requires an ExpenseRepository");
  }
  if (!expense || typeof expense !== "object") {
    throw new Error("createExpense requires an expense payload");
  }
  return repo.create(expense, targetId);
};
