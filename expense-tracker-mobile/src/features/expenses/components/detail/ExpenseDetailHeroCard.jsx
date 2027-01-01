import React from "react";
import { CalendarDays, Repeat } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppCard } from "@/shared/components/display/AppCard";
import { StatusChip } from "@/shared/components/display/StatusChip";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { formatDate } from "@/shared/utils/format/dateUtils";
import { isGainType } from "@/features/expenses/utils/detail/expenseDetailView";
import { ExpenseDetailStat } from "./ExpenseDetailStat";

export function ExpenseDetailHeroCard({ expense }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  const isGain = isGainType(expense.type);

  return (
    <AppCard className="space-y-4 p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-base font-bold md:text-lg">{expense.name}</h2>
        <StatusChip
          status={isGain ? "success" : "error"}
          label={t(isGain ? "expenses.card.typeIncome" : "expenses.card.typeExpense")}
          size="medium"
        />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-2">
        <p
          className={cn(
            "text-3xl font-bold tabular-nums",
            isGain ? "text-emerald-500" : "text-red-500",
          )}
        >
          {format(Math.abs(expense.amount))}
        </p>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden />
          {formatDate(expense.date) || "-"}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 lg:grid-cols-2">
        <ExpenseDetailStat label={t("expenses.detail.category")} value={expense.categoryName} />
        <ExpenseDetailStat label={t("expenses.detail.paymentMethod")} value={expense.paymentMethod} />
        <ExpenseDetailStat
          label={t("expenses.detail.recurring")}
          value={expense.isRecurring ? t("common.yes") : t("common.no")}
          icon={Repeat}
        />
      </div>

      {expense.comments && (
        <div className="border-t border-border pt-3">
          <p className="mb-1 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">
            {t("expenses.detail.comments")}
          </p>
          <p className="break-words text-sm">{expense.comments}</p>
        </div>
      )}
    </AppCard>
  );
}

export default ExpenseDetailHeroCard;
