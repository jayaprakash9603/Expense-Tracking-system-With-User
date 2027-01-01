const GAIN_TYPES = ["gain", "income", "inflow", "credit"];

export function isGainType(type) {
  return GAIN_TYPES.includes(String(type || "").toLowerCase());
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

export function buildCategoryStats(category) {
  const cat = asObject(category);
  if (!cat) return null;
  return {
    name: cat.name || "-",
    color: cat.color || null,
    percentage: Math.round(cat.percentageOfTotalExpenses ?? 0),
    stats: [
      { key: "count", value: cat.totalExpensesInCategory ?? 0, kind: "count" },
      { key: "total", value: cat.totalAmountInCategory ?? 0, kind: "money" },
      { key: "average", value: cat.averageAmountInCategory ?? 0, kind: "money" },
      { key: "thisMonth", value: cat.expensesThisMonthInCategory ?? 0, kind: "count" },
    ],
  };
}

export function buildPaymentStats(paymentMethodInfo) {
  const pm = asObject(paymentMethodInfo);
  if (!pm) return null;
  return {
    name: pm.displayName || pm.name || "-",
    color: null,
    percentage: Math.round(pm.percentageOfTotalExpenses ?? 0),
    stats: [
      { key: "count", value: pm.totalExpensesWithMethod ?? 0, kind: "count" },
      { key: "total", value: pm.totalAmountWithMethod ?? 0, kind: "money" },
      { key: "average", value: pm.averageAmountWithMethod ?? 0, kind: "money" },
      { key: "thisMonth", value: pm.expensesThisMonthWithMethod ?? 0, kind: "count" },
    ],
  };
}

export function buildOccurrenceTiles(occurrence) {
  if (!occurrence) return [];
  return [
    { key: "thisMonth", value: occurrence.occurrencesThisMonth ?? 0, kind: "count" },
    { key: "thisYear", value: occurrence.occurrencesThisYear ?? 0, kind: "count" },
    { key: "average", value: occurrence.averageAmount ?? 0, kind: "money" },
    { key: "allTime", value: occurrence.totalAmountAllTime ?? 0, kind: "money" },
    { key: "first", value: occurrence.firstOccurrence, kind: "date" },
    { key: "last", value: occurrence.lastOccurrence, kind: "date" },
    { key: "min", value: occurrence.minAmount ?? 0, kind: "money" },
    { key: "max", value: occurrence.maxAmount ?? 0, kind: "money" },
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

/** Builds the single view model the detail page renders from the detailed API payload. */
export function buildExpenseDetailModel(data) {
  if (!data) return null;
  const paymentName =
    asObject(data.paymentMethodInfo)?.displayName ||
    asObject(data.paymentMethodInfo)?.name ||
    (typeof data.paymentMethod === "string" ? data.paymentMethod : "") ||
    "-";
  return {
    id: data.id,
    name: data.expenseName || data.name || "-",
    amount: Number(data.amount ?? 0),
    date: data.date || "",
    type: data.type || "",
    comments: data.comments || "",
    isRecurring: Boolean(data.isRecurring ?? data.recurring ?? false),
    categoryName: asObject(data.category)?.name || "-",
    paymentMethod: paymentName,
    category: buildCategoryStats(data.category),
    payment: buildPaymentStats(data.paymentMethodInfo),
    occurrence: asObject(data.occurrenceInfo),
    budgets: mapBudgetRows(data.linkedBudgets),
  };
}
