import React from "react";
import { AppDialog } from "@/shared/components/overlay/AppDialog";
import { Button } from "@/shared/components/app-shadcn";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { formatDate } from "@/shared/utils/format/dateUtils";
import { isGainType } from "@/features/expenses/utils/detail/expenseDetailView";

function DeleteRow({ label, value, valueClassName }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("min-w-0 truncate text-right font-medium", valueClassName)}>{value}</span>
    </div>
  );
}

/**
 * Delete confirmation that mirrors the web "Deletion Confirmation" modal:
 * a key/value summary of the expense, a red cancel and a primary confirm.
 */
export function ExpenseDeleteDialog({ expense, open, onOpenChange, onConfirm, loading = false }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  const item = expense || {};
  const isGain = isGainType(item.type);
  const amount = Math.abs(Number(item.amount || 0));
  const net = isGain ? amount : -amount;

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("expenses.deleteDialog.title")}
      footer={
        <>
          <Button type="button" variant="destructive" onClick={() => onOpenChange?.(false)}>
            {t("expenses.deleteDialog.decline")}
          </Button>
          <Button type="button" onClick={onConfirm} disabled={loading}>
            {t("expenses.deleteDialog.approve")}
          </Button>
        </>
      }
    >
      <div className="divide-y divide-border rounded-md border border-border px-3">
        <DeleteRow label={t("expenses.deleteDialog.name")} value={item.name || item.title || "—"} />
        <DeleteRow label={t("expenses.deleteDialog.amount")} value={format(amount)} />
        <DeleteRow label={t("expenses.deleteDialog.type")} value={t(isGain ? "expenses.card.typeIncome" : "expenses.card.typeExpense")} />
        <DeleteRow label={t("expenses.deleteDialog.paymentMethod")} value={item.paymentMethod || "—"} />
        <DeleteRow
          label={t("expenses.deleteDialog.netAmount")}
          value={format(net)}
          valueClassName={isGain ? "text-emerald-500" : "text-red-500"}
        />
        <DeleteRow label={t("expenses.deleteDialog.date")} value={formatDate(item.date) || "—"} />
      </div>
    </AppDialog>
  );
}

export default ExpenseDeleteDialog;
