import React from "react";
import { cn } from "@/lib/utils";

export function ExpenseDetailStat({ label, value, icon: Icon, valueClassName, className }) {
  return (
    <div className={cn("min-w-0 rounded-lg border border-border bg-muted/30 px-3 py-2.5", className)}>
      <div className="flex items-center gap-1.5 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">
        {Icon && <Icon className="h-3 w-3 shrink-0" aria-hidden />}
        <span className="truncate">{label}</span>
      </div>
      <p className={cn("mt-1 truncate text-sm font-semibold tabular-nums text-foreground", valueClassName)}>
        {value}
      </p>
    </div>
  );
}

export default ExpenseDetailStat;
