import React from "react";
import { ArrowDown, ArrowUp, CreditCard, Pencil, Tag, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/shared/components/app-shadcn";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { isGainType } from "@/features/expenses/utils/detail/expenseDetailView";

/**
 * Expense list card: tap selects it (reveals edit/delete), name opens the detail page.
 * Mirrors the web ExpenseCard behaviour.
 */
export function ExpenseCard({ expense, selected = false, onSelect, onOpen, onEdit, onDelete, className }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  const isGain = isGainType(expense.type);
  const ArrowIcon = isGain ? ArrowUp : ArrowDown;
  const showActions = selected && (onEdit || onDelete);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect?.(expense);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={() => onSelect?.(expense)}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex min-h-[7.5rem] cursor-pointer flex-col gap-1.5 rounded-lg border bg-card p-3 text-left shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected
          ? isGain
            ? "border-emerald-500 bg-emerald-500/5"
            : "border-red-500 bg-red-500/5"
          : "border-border",
        showActions && "pb-11",
        className,
      )}
    >
      <div className="min-w-0 border-b border-border pb-1">
        <Button
          type="button"
          variant="link"
          onClick={(e) => {
            e.stopPropagation();
            onOpen?.(expense);
          }}
          className="h-auto max-w-full justify-start p-0 text-sm font-bold text-foreground no-underline hover:underline"
        >
          <span className="line-clamp-1 text-left">{expense.title || "—"}</span>
        </Button>
      </div>

      <div
        className={cn(
          "flex items-center gap-1.5 text-base font-bold tabular-nums",
          isGain ? "text-emerald-500" : "text-red-500",
        )}
      >
        <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden />
        {format(Math.abs(expense.amount))}
      </div>

      <div className="flex min-w-0 items-center gap-3 text-xs text-muted-foreground">
        <span className="flex min-w-0 flex-1 items-center gap-1">
          <Tag className="h-3 w-3 shrink-0 text-primary" aria-hidden />
          <span className="truncate font-medium">{expense.subtitle || "—"}</span>
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-1">
          <CreditCard className="h-3 w-3 shrink-0" aria-hidden />
          <span className="truncate font-medium">{expense.paymentMethod || "—"}</span>
        </span>
      </div>

      <p className="mt-auto line-clamp-2 min-h-[2.75em] border-t border-border pt-1 text-[0.6875rem] leading-snug text-muted-foreground">
        {expense.comments || t("expenses.card.noComments")}
      </p>

      {showActions && (
        <div
          className="absolute bottom-2 right-2 flex gap-1 rounded-md border border-border bg-background p-0.5 shadow-sm"
          onClick={(e) => e.stopPropagation()}
        >
          {onEdit && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-sky-500"
              onClick={() => onEdit(expense)}
              aria-label={t("common.edit")}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          )}
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-red-500"
              onClick={() => onDelete(expense)}
              aria-label={t("common.delete")}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default ExpenseCard;
