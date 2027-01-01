import React from "react";
import { cn } from "@/lib/utils";
import { AppCard } from "@/shared/components/display/AppCard";
import { AppBadge } from "@/shared/components/display/AppBadge";
import { SectionHeader } from "@/shared/components/display/SectionHeader";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { ExpenseDetailStat } from "./ExpenseDetailStat";

/** Category or payment-method breakdown, shown as a colour-accented card with four stats. */
export function ExpenseDetailBreakdownCard({ title, icon, name, color, percentage, stats }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();

  return (
    <AppCard
      className="space-y-3 border-l-4 p-4 md:p-5"
      style={color ? { borderLeftColor: color } : undefined}
    >
      <SectionHeader icon={icon} title={title} className="mb-0">
        <AppBadge variant="outline" size="sm">
          {percentage}%
        </AppBadge>
      </SectionHeader>

      <div className="flex min-w-0 items-center gap-2">
        <span
          className={cn("h-2.5 w-2.5 shrink-0 rounded-full", !color && "bg-primary")}
          style={color ? { backgroundColor: color } : undefined}
          aria-hidden
        />
        <p className="truncate text-sm font-semibold">{name}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {stats.map((stat) => (
          <ExpenseDetailStat
            key={stat.key}
            label={t(`expenses.detail.breakdown.${stat.key}`)}
            value={stat.kind === "money" ? format(stat.value) : stat.value}
          />
        ))}
      </div>
    </AppCard>
  );
}

export default ExpenseDetailBreakdownCard;
