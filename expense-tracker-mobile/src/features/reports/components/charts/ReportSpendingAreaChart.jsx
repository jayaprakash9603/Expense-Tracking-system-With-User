import { AppAreaChart } from "@/shared/components/chart/AppAreaChart";
import { ChartCard } from "@/shared/components/chart/ChartCard";
import {
  REPORT_SPENDING_AREA_CHART_HEIGHT,
  SPENDING_TREND_CHART_MARGIN,
} from "@/shared/constants/dashboardChartHeights";
import { SpendingChartTooltip } from "@/shared/components/charts/dashboard/SpendingChartTooltip";
import { ReportDailyBreakdownTooltip } from "@/features/reports/components/charts/ReportDailyBreakdownTooltip";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { cn } from "@/lib/utils";

export function ReportSpendingAreaChart({
  displayDaily,
  areaKeys,
  tooltipSelectedType,
  dailyRefreshing,
  dailyBreakdownMode,
}) {
  const { t } = useLanguage();
  const customTooltip = dailyBreakdownMode ? (
    <ReportDailyBreakdownTooltip
      breakdownMode={dailyBreakdownMode}
      tooltipSelectedType={tooltipSelectedType}
    />
  ) : (
    <SpendingChartTooltip selectedType={tooltipSelectedType} />
  );

  return (
    <ChartCard
      fillHeight
      title={t("dashboard.spendingTrend")}
      className={cn("w-full min-w-0 transition-opacity", dailyRefreshing && "opacity-60")}
      contentClassName="pb-0"
    >
      <AppAreaChart
        data={displayDaily.data}
        config={displayDaily.config}
        dataKeys={areaKeys}
        xAxisKey="date"
        height={REPORT_SPENDING_AREA_CHART_HEIGHT}
        showLegend={false}
        margin={SPENDING_TREND_CHART_MARGIN}
        customTooltip={customTooltip}
      />
    </ChartCard>
  );
}
