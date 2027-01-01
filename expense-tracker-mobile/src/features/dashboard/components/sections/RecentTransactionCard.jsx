import React, { useMemo } from "react";
import { ArrowDown, ArrowUp, CalendarDays, ChevronRight, Tag } from "lucide-react";
import { Button } from "@/shared/components/app-shadcn";
import { cn } from "@/lib/utils";
import { buildRecentTransactionRow } from "@/features/dashboard/utils/buildRecentTransactionRow";

export function RecentTransactionCard({
  transaction,
  format,
  animated,
  onExpenseNavigate,
  onCategoryNavigate,
}) {
  const row = useMemo(() => buildRecentTransactionRow(transaction), [transaction]);
  const isGain = row.variant === "gain";
  const TypeIcon = isGain ? ArrowUp : ArrowDown;
  const canOpenExpense = row.id != null;
  const canOpenCategory = row.categoryId != null;

  const openExpense = () => {
    if (canOpenExpense) onExpenseNavigate?.(row.id);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openExpense();
    }
  };

  const handleCategoryClick = (e) => {
    e.stopPropagation();
    if (canOpenCategory) onCategoryNavigate?.(row.categoryId);
  };

  return (
    <div
      role={canOpenExpense ? "link" : undefined}
      tabIndex={canOpenExpense ? 0 : undefined}
      onClick={openExpense}
      onKeyDown={handleKeyDown}
      className={cn(
        "group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm",
        canOpenExpense &&
          "cursor-pointer hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        animated && "transition-all duration-200",
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
          isGain
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "bg-red-500/10 text-red-500",
        )}
        aria-hidden
      >
        <TypeIcon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-sm font-semibold leading-tight text-foreground">
          {row.name || "—"}
        </p>
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!canOpenCategory}
            onClick={handleCategoryClick}
            className="h-6 min-w-0 max-w-[60%] gap-1 rounded-full px-2 text-xs font-medium text-muted-foreground hover:text-primary"
          >
            <Tag className="h-3 w-3 shrink-0" />
            <span className="truncate">{row.categoryName || "—"}</span>
          </Button>
          <span className="inline-flex shrink-0 items-center gap-1">
            <CalendarDays className="h-3 w-3" aria-hidden />
            {row.dateLabel}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <span
          className={cn(
            "text-sm font-bold tabular-nums",
            isGain ? "text-emerald-600 dark:text-emerald-400" : "text-red-500",
          )}
        >
          {isGain ? "+" : "-"}
          {format(Math.abs(row.amount))}
        </span>
        {canOpenExpense && (
          <ChevronRight className="h-4 w-4 text-muted-foreground/60" aria-hidden />
        )}
      </div>
    </div>
  );
}
