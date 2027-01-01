import { AppAreaChart } from "@/shared/components/chart/AppAreaChart";
import { ChartCard } from "@/shared/components/chart/ChartCard";
import { ChartSkeleton } from "@/shared/components/chart/ChartSkeleton";
import { TimeframeSelector, ChartTypeToggle } from "@/shared/components/chart/ChartControls";
import { SPENDING_FLOW_OPTIONS } from "@/config/chart/chartConfig";
import {
  SPENDING_TREND_CHART_HEIGHT,
  SPENDING_TREND_CHART_MARGIN,
} from "@/shared/constants/dashboardChartHeights";
import { SpendingChartTooltip } from "@/shared/components/charts/dashboard/SpendingChartTooltip";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { cn } from "@/lib/utils";
import { CONTROL_TF_CLASS, reportFlowToLossGain } from "../reports/expenseReportContentConstants";

export function ExpenseReportDailyTrendCard({
  ready = true,
  displayDaily,
  areaKeys,
  tooltipSelectedType,
  tagline,
  dailyRefreshing,
  dailyFlowType,
  onDailyFlowTypeChange,
  dailyTimeframe,
  onDailyTimeframeChange,
}) {
  const { t } = useLanguage();

  return (
    <ChartCard
      fillHeight
      stackActionsBelowTitleOnSmall
      title={t("dashboard.spendingTrend")}
      description={tagline}
      className={cn("w-full min-w-0 transition-opacity", dailyRefreshing && "opacity-60")}
      actions={
        <>
          <ChartTypeToggle
            options={SPENDING_FLOW_OPTIONS}
            value={reportFlowToLossGain(dailyFlowType)}
            onChange={(id) => onDailyFlowTypeChange(id === "loss" ? "outflow" : "inflow")}
          />
          <TimeframeSelector
            value={dailyTimeframe}
            onChange={onDailyTimeframeChange}
            className={CONTROL_TF_CLASS}
          />
        </>
      }
    >
      <div className="pt-2 pb-0 pl-0 pr-1 sm:px-0.5">
        {ready ? (
          <AppAreaChart
            data={displayDaily.data}
            config={displayDaily.config}
            dataKeys={areaKeys}
            xAxisKey="date"
            height={SPENDING_TREND_CHART_HEIGHT}
            showLegend={false}
            margin={SPENDING_TREND_CHART_MARGIN}
            customTooltip={<SpendingChartTooltip selectedType={tooltipSelectedType} />}
          />
        ) : (
          <ChartSkeleton height={SPENDING_TREND_CHART_HEIGHT} />
        )}
      </div>
    </ChartCard>
  );
}
