import { extractExpenseDetails } from "@/domain/expenses/expense.utils";
import { normalizeApiListOrObjectArrays } from "@/shared/utils/api/normalizeApiList";

export function normalizeExpenseRows(data) {
  const base = normalizeApiListOrObjectArrays(data, "content", "expenses");

  return base
    .map((row) => {
      const details = extractExpenseDetails(row);
      const id = details?.id ?? row?.id;
      if (!id) return null;
      return {
        id,
        expenseName: details?.expenseName || details?.name || row?.expenseName || row?.name || "",
        date: details?.date || row?.date || "",
        amount: details?.amount ?? row?.amount ?? 0,
        type: details?.type || row?.type || "",
        categoryName:
          row?.categoryName || details?.categoryName || row?.category || details?.category || "",
        paymentMethod:
          details?.paymentMethod ||
          row?.paymentMethod ||
          row?.paymentMethodInfo?.name ||
          details?.paymentMethodInfo?.name ||
          "",
        comments: details?.comments ?? row?.comments ?? "",
        includeInBudget:
          typeof row?.includeInBudget === "boolean"
            ? row.includeInBudget
            : typeof details?.includeInBudget === "boolean"
              ? details.includeInBudget
              : undefined,
      };
    })
    .filter(Boolean);
}

export function buildInitialBudgetErrors() {
  return {
    name: "",
    description: "",
    amount: "",
    startDate: "",
    endDate: "",
  };
}
