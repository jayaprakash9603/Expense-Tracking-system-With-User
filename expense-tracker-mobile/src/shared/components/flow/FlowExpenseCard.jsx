import React from "react";
import { ArrowUp, ArrowDown, Tag, CreditCard } from "lucide-react";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { cn } from "@/lib/utils";

/**
 * Flow list card, sized like the web `ExpenseCard`: fixed 155px height, bordered,
 * name with a divider, amount with direction arrow, category and payment with
 * accent icons, then a divider and the comment (two lines max).
 */
export function FlowExpenseCard({
  expense,
  flowTab,
  onClick,
  className,
  hideCategory = false,
  hidePaymentMethod = false,
}) {
  const { format: formatMoney } = useMoneyFormatter();

  const rawType = expense.type?.toLowerCase() || "outflow";
  const isGain =
    flowTab === "inflow" ||
    (flowTab === "all" && ["gain", "income", "inflow"].includes(rawType));
  const amountColor = isGain ? "text-emerald-500" : "text-red-500";
  const ArrowIcon = isGain ? ArrowUp : ArrowDown;

  const categoryName = expense.categoryName || expense.category || "Uncategorized";
  const paymentMethod = expense.paymentMethod || "Unknown";
  const comments = expense.comments || expense.description || "";

  return (
    <div
      className={cn(
        "flex h-[155px] w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-lg border bg-card p-3 shadow-sm transition-shadow hover:shadow-md",
        className,
      )}
      onClick={onClick}
    >
      <div className="min-w-0 border-b border-border pb-2">
        <span
          className="block truncate text-[14px] font-bold leading-tight text-foreground"
          title={expense.name}
        >
          {expense.name}
        </span>
      </div>

      <div className={cn("mt-2 flex items-center gap-1.5 text-[16px] font-bold leading-tight tabular-nums", amountColor)}>
        <ArrowIcon className="h-4 w-4 shrink-0" aria-hidden />
        <span className="truncate">{formatMoney(expense.amount)}</span>
      </div>

      {(!hideCategory || !hidePaymentMethod) && (
        <div className="mt-2 flex items-center gap-3 text-[12px] text-muted-foreground">
          {!hideCategory ? (
            <div className="flex min-w-0 flex-1 items-center gap-1">
              <Tag className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
              <span className="truncate font-medium text-foreground">{categoryName}</span>
            </div>
          ) : null}
          {!hidePaymentMethod ? (
            <div className="flex min-w-0 flex-1 items-center gap-1">
              <CreditCard className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
              <span className="truncate font-medium text-foreground">{paymentMethod}</span>
            </div>
          ) : null}
        </div>
      )}

      {comments && (
        <p
          className="mt-auto border-t border-border pt-2 text-[11px] leading-snug text-muted-foreground"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {comments}
        </p>
      )}
    </div>
  );
}

export default FlowExpenseCard;
