const GAIN_TYPES = ["gain", "income", "inflow", "credit"];

export function isGainType(type) {
  return GAIN_TYPES.includes(String(type || "").toLowerCase());
}

export function buildCategoryStats(category) {
  if (!category) return null;
  return {
    name: category.name || "-",
    color: category.color || null,
    percentage: category.percentageOfTotalExpenses ?? 0,
    stats: [
      { key: "count", value: category.totalExpensesInCategory ?? 0, kind: "count" },
      { key: "total", value: category.totalAmountInCategory ?? 0, kind: "money" },
      { key: "average", value: category.averageAmountInCategory ?? 0, kind: "money" },
      { key: "thisMonth", value: category.expensesThisMonthInCategory ?? 0, kind: "count" },
    ],
  };
}

export function buildPaymentStats(paymentMethodInfo) {
  if (!paymentMethodInfo) return null;
  return {
    name: paymentMethodInfo.displayName || paymentMethodInfo.name || "-",
    color: null,
    percentage: paymentMethodInfo.percentageOfTotalExpenses ?? 0,
    stats: [
      { key: "count", value: paymentMethodInfo.totalExpensesWithMethod ?? 0, kind: "count" },
      { key: "total", value: paymentMethodInfo.totalAmountWithMethod ?? 0, kind: "money" },
      { key: "average", value: paymentMethodInfo.averageAmountWithMethod ?? 0, kind: "money" },
      { key: "thisMonth", value: paymentMethodInfo.expensesThisMonthWithMethod ?? 0, kind: "count" },
    ],
  };
}

export function buildOccurrenceTiles(occurrence) {
  if (!occurrence) return [];
  return [
    { key: "thisMonth", value: occurrence.occurrencesThisMonth ?? 0, kind: "count", icon: "calendar" },
    { key: "thisYear", value: occurrence.occurrencesThisYear ?? 0, kind: "count", icon: "calendarRange" },
    { key: "average", value: occurrence.averageAmount ?? 0, kind: "money", icon: "trend" },
    { key: "allTime", value: occurrence.totalAmountAllTime ?? 0, kind: "money", icon: "wallet" },
    { key: "first", value: occurrence.firstOccurrence, kind: "date", icon: "flag" },
    { key: "last", value: occurrence.lastOccurrence, kind: "date", icon: "flagEnd" },
    { key: "min", value: occurrence.minAmount ?? 0, kind: "money", icon: "down" },
    { key: "max", value: occurrence.maxAmount ?? 0, kind: "money", icon: "up" },
  ];
}

export function mapBudgetRows(linkedBudgets) {
  if (!Array.isArray(linkedBudgets)) return [];
  return linkedBudgets.map((budget, index) => ({
    ...budget,
    id: budget.id ?? `budget-${index}`,
    name: budget.name || "-",
    description: budget.description || "",
    amount: Number(budget.amount ?? 0),
    usedAmount: Number(budget.usedAmount ?? 0),
    percentageUsed: Number(budget.percentageUsed ?? 0),
  }));
}
