export const assertBillRepository = (candidate) => {
  for (const method of ["list", "listAll", "getById", "create", "update", "remove"]) {
    if (typeof candidate?.[method] !== "function") {
      throw new Error(`BillRepository must implement ${method}()`);
    }
  }
  return true;
};
