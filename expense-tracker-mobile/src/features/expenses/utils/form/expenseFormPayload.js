import { normalizePaymentMethod } from "@/domain/shared/paymentMethod.utils";
import { EXPENSE_FORM_VALIDATION_MESSAGES } from "@/features/expenses/config/expenseConfig";
import {
  createEmptyExpenseFormErrors,
  normalizeExpenseTransactionType,
} from "@/features/expenses/utils/expenseFormState";

export function validateExpenseForm(formData) {
  const nextErrors = createEmptyExpenseFormErrors();
  const msg = EXPENSE_FORM_VALIDATION_MESSAGES;
  if (!String(formData.expenseName || "").trim()) {
    nextErrors.expenseName = msg.expenseName;
  }
  const amount = Number(formData.amount);
  if (!formData.amount || !Number.isFinite(amount) || amount <= 0) {
    nextErrors.amount = msg.amount;
  }
  if (!formData.date) {
    nextErrors.date = msg.date;
  }
  if (!formData.transactionType) {
    nextErrors.transactionType = msg.transactionType;
  }
  return nextErrors;
}

export function buildExpensePayload(formData, selectedBudgetIds) {
  const amount = Number(formData.amount) || 0;
  const normalizedPaymentMethod = normalizePaymentMethod(formData.paymentMethod);
  return {
    date: formData.date,
    budgetIds: selectedBudgetIds,
    categoryId: formData.category || "",
    expense: {
      expenseName: String(formData.expenseName || "").trim(),
      amount,
      netAmount: amount,
      paymentMethod: normalizedPaymentMethod,
      type: normalizeExpenseTransactionType(formData.transactionType),
      comments: formData.comments || "",
      creditDue: normalizedPaymentMethod === "creditNeedToPaid" ? amount : 0,
    },
  };
}
