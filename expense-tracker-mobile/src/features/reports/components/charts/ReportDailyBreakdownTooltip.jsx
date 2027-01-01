import React from "react";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { buildReportDailyBreakdown } from "@/features/reports/utils/buildReportDailyBreakdown";
import {
  formatDateLabel,
  resolveDisplayTotals,
  resolveTooltipPositionStyle,
} from "@/features/reports/utils/dailyBreakdownTooltipUtils";
import { DailyBreakdownTooltipCard } from "@/features/reports/components/charts/tooltip/DailyBreakdownTooltipCard";

export function ReportDailyBreakdownTooltip({
  active,
  payload,
  label,
  coordinate,
  viewBox,
  breakdownMode,
  tooltipSelectedType = "loss",
}) {
  const { format: formatMoney } = useMoneyFormatter();
  const { t } = useLanguage();

  if (!active || !payload?.length || !breakdownMode) return null;

  const payloadRow = payload[0].payload;
  const expenses = payloadRow.expenses || [];
  const unknown = t("chart.uncategorized");
  const { lossRows, gainRows } = buildReportDailyBreakdown(expenses, breakdownMode, unknown);
  const { spending, income } = resolveDisplayTotals(payload, tooltipSelectedType);
  const net = income - spending;
  const dateLabel = formatDateLabel(label);
  const lossTitle =
    breakdownMode === "category" ? t("reports.dailyTooltip.lossCategories") : t("reports.dailyTooltip.lossPaymentMethods");
  const gainTitle =
    breakdownMode === "category" ? t("reports.dailyTooltip.gainCategories") : t("reports.dailyTooltip.gainPaymentMethods");

  return (
    <div style={resolveTooltipPositionStyle(coordinate, viewBox)}>
      <DailyBreakdownTooltipCard
        dateLabel={dateLabel}
        spending={spending}
        income={income}
        lossTitle={lossTitle}
        gainTitle={gainTitle}
        lossRows={lossRows}
        gainRows={gainRows}
        net={net}
        formatMoney={formatMoney}
        t={t}
        breakdownMode={breakdownMode}
      />
    </div>
  );
}

export default ReportDailyBreakdownTooltip;
