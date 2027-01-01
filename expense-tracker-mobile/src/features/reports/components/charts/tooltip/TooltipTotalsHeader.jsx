import { ArrowUpDown, Calendar } from "lucide-react";
import { CardHeader } from "@/components/ui/card";

export function TooltipTotalsHeader({ dateLabel, spending, income, formatMoney, t }) {
  return (
    <CardHeader className="relative space-y-0 overflow-hidden bg-amber-500 p-2 pb-2 pt-2 text-white shadow-none dark:bg-amber-600">
      <div
        className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-gradient-to-br from-white/35 via-white/10 to-transparent"
        aria-hidden
      />
      <div className="relative mb-1.5 flex items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1 text-[0.5625rem] font-bold uppercase tracking-wider text-white/95">
          <Calendar className="h-3 w-3 shrink-0" />
          <span className="truncate">{dateLabel}</span>
        </div>
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-[1px]"
          aria-hidden
        >
          <ArrowUpDown className="h-3 w-3" strokeWidth={2.5} />
        </span>
      </div>
      <div className="relative grid grid-cols-2 gap-2">
        <div className="min-w-0">
          <div className="text-[0.5625rem] font-medium text-white/90">{t("dashboard.totalSpending")}</div>
          <div className="truncate text-sm font-bold leading-tight text-white">{formatMoney(spending)}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[0.5625rem] font-medium text-white/90">{t("dashboard.totalIncome")}</div>
          <div className="truncate text-sm font-bold leading-tight text-cyan-100 dark:text-cyan-200">
            {formatMoney(income)}
          </div>
        </div>
      </div>
    </CardHeader>
  );
}
