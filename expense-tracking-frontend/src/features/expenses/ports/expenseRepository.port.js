export const assertExpenseRepository = (candidate) => {
  const required = [
    "list",
    "listPaginated",
    "getById",
    "create",
    "update",
    "remove",
  ];
  for (const method of required) {
    if (typeof candidate?.[method] !== "function") {
      throw new Error(`ExpenseRepository must implement ${method}()`);
    }
  }
  return true;
};
