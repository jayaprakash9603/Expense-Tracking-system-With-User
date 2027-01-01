import React from "react";
import { SummaryConfirmDialog } from "@/shared/components/overlay/SummaryConfirmDialog";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { formatDate } from "@/shared/utils/format/dateUtils";
import { isGainType } from "@/features/expenses/utils/detail/expenseDetailView";

/**
 * Expense delete confirmation built on the shared SummaryConfirmDialog, so it
 * matches the web "Deletion Confirmation" modal.
 */
export function ExpenseDeleteDialog({ expense, open, onOpenChange, onConfirm, loading = false }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  const item = expense || {};
  const isGain = isGainType(item.type);
  const amount = Math.abs(Number(item.amount || 0));
  const net = isGain ? amount : -amount;

  const rows = [
    { id: "name", label: t("expenses.deleteDialog.name"), value: item.name || item.title || "—" },
    { id: "amount", label: t("expenses.deleteDialog.amount"), value: format(amount) },
    {
      id: "type",
      label: t("expenses.deleteDialog.type"),
      value: t(isGain ? "expenses.card.typeIncome" : "expenses.card.typeExpense"),
    },
    { id: "paymentMethod", label: t("expenses.deleteDialog.paymentMethod"), value: item.paymentMethod || "—" },
    {
      id: "netAmount",
      label: t("expenses.deleteDialog.netAmount"),
      value: format(net),
      tone: isGain ? "success" : "danger",
    },
    { id: "date", label: t("expenses.deleteDialog.date"), value: formatDate(item.date) || "—" },
  ];

  return (
    <SummaryConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("expenses.deleteDialog.title")}
      rows={rows}
      onConfirm={onConfirm}
      confirmLabel={t("expenses.deleteDialog.approve")}
      cancelLabel={t("expenses.deleteDialog.decline")}
      loading={loading}
    />
  );
}

export default ExpenseDeleteDialog;
