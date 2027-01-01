export const listExpenses = async (repo, params = {}) => {
  if (!repo || typeof repo.list !== "function") {
    throw new Error("listExpenses requires an ExpenseRepository");
  }
  return repo.list(params);
};
