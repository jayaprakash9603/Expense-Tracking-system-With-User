import { getFuzzyMatchIndices } from "@/shared/utils/fuzzy/expenseFuzzyUtils";
import { formatPaymentMethodLabel } from "@/shared/utils/payment/formatPaymentMethodLabel";

export function resolveFlowCategoryName(row) {
  const category = row.categoryName || row.category;
  if (category && typeof category === "object") return category.name || "";
  return category || "";
}

export function expenseMatchesSearchQuery(expense, rawQuery) {
  const q = (rawQuery || "").trim();
  if (!q) return true;
  const blob = [
    expense.name,
    expense.description,
    expense.comments,
    resolveFlowCategoryName(expense),
    expense.paymentMethod,
    String(expense.amount),
    expense.type,
  ]
    .filter(Boolean)
    .join(" ");
  return getFuzzyMatchIndices(blob, q) != null;
}

export function toExpenseCardItem(row) {
  return {
    id: row.id,
    title: row.name,
    subtitle: resolveFlowCategoryName(row),
    amount: row.amount,
    date: row.date,
    type: row.type,
    paymentMethod: formatPaymentMethodLabel(row.paymentMethod),
    comments: row.comments || row.description || "",
  };
}
