import React from "react";
import { Receipt, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import {
  SummaryCard,
  SummaryCardGrid,
  SummaryCardSkeleton,
} from "@/shared/components/display/SummaryCard";

/**
 * KPI row shown on the Details view of a flow page: item count, income total,
 * expense total and net flow. Same card style as the bills and budget overviews.
 */
export function FlowKpiCards({ countLabel, count = 0, income = 0, expense = 0, loading = false, className }) {
  const { t } = useLanguage();

  if (loading) {
    return (
      <SummaryCardGrid className={className}>
        <SummaryCardSkeleton variant="blue" />
        <SummaryCardSkeleton variant="purple" />
        <SummaryCardSkeleton variant="amber" />
        <SummaryCardSkeleton variant="rose" />
      </SummaryCardGrid>
    );
  }

  return (
    <SummaryCardGrid className={className}>
      <SummaryCard
        title={countLabel}
        value={String(count)}
        icon={Receipt}
        variant="blue"
      />
      <SummaryCard
        title={t("flows.kpi.income")}
        rawAmount={income}
        icon={TrendingUp}
        variant="purple"
      />
      <SummaryCard
        title={t("flows.kpi.expense")}
        rawAmount={expense}
        icon={TrendingDown}
        variant="amber"
      />
      <SummaryCard
        title={t("flows.kpi.net")}
        rawAmount={income - expense}
        icon={Wallet}
        variant="rose"
      />
    </SummaryCardGrid>
  );
}

export default FlowKpiCards;
