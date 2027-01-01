import { useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FlowPageLayout,
  FlowExpenseCards,
  FlowReportsToolbarButton,
  FlowViewModeToggle,
} from "@/shared/components/flow";
import { AppBarChart } from "@/shared/components/chart/AppBarChart";
import { ChartCard } from "@/shared/components/chart/ChartCard";
import { ExpenseQuickActions } from "@/shared/components/entity-form";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useFlowViewMode } from "@/shared/hooks/flow/useFlowViewMode";
import { useBudgetList } from "../hooks/list/useBudgetList";
import { useBudgetsFlowData } from "../hooks/flow/useBudgetsFlowData";
import { BudgetOverviewStatCards } from "../components/overview/BudgetOverviewStatCards";
import { BudgetDetailsList } from "../components/overview/BudgetDetailsList";
import { toBudgetCardModel } from "@/domain/budgets/budget.transformers";
import { FLOW_PAGE_CHART_HEIGHT } from "@/config/chart/chartConfig";

// Tighter than FLOW_BAR_CHART_MARGIN so the plot fills the card instead of a wide empty frame.
const BUDGET_CHART_MARGIN = { top: 10, right: 4, left: 0, bottom: 2 };

// Chart and Details share one FlowPageLayout so the range, flow tabs and view toggle never move.
export function BudgetListPageView() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useFlowViewMode("budgets");
  const isChartView = viewMode === "chart";
  const budgetList = useBudgetList({ transformItem: toBudgetCardModel });
  const {
    activeRange,
    setActiveRange,
    rangeLabel,
    flowTab,
    setFlowTab,
    goNext,
    goPrev,
    resetOffset,
    rangeOptions,
    loading,
    chartData,
    cardData,
    chartConfig,
  } = useBudgetsFlowData();

  const handleAdd = useCallback(() => navigate("/budgets/add"), [navigate]);
  const handleEdit = useCallback((id) => navigate(`/budgets/edit/${id}`), [navigate]);
  const handleUpload = useCallback(() => navigate("/upload/budgets"), [navigate]);

  const barDataKeys = useMemo(() => {
    if (flowTab === "inflow") return ["income"];
    if (flowTab === "outflow") return ["expense"];
    return ["income", "expense"];
  }, [flowTab]);

  const overviewStats = useMemo(() => {
    const items = budgetList.items || [];
    let totalAllocated = 0;
    let totalSpent = 0;
    items.forEach((b) => {
      totalAllocated += Number(b.amount) || 0;
      totalSpent += Number(b.spent) || 0;
    });
    const totalRemaining = totalAllocated - totalSpent;
    const n = items.length;
    return {
      allCount: n,
      totalAllocated,
      totalSpent,
      totalRemaining,
      sparkCount: [Math.max(0, n - 1), n],
      sparkAllocated: [totalAllocated * 0.85, totalAllocated],
      sparkSpent: [totalSpent * 0.85, totalSpent],
      sparkRemaining: [totalRemaining * 1.05, totalRemaining],
    };
  }, [budgetList.items]);

  const headerActions = useMemo(
    () => (
      <div className="flex items-center gap-1.5 sm:gap-2">
        <FlowReportsToolbarButton to="/budget/reports" />
        <FlowViewModeToggle value={viewMode} onChange={setViewMode} />
      </div>
    ),
    [viewMode, setViewMode],
  );

  const kpiSection = isChartView ? null : (
    <BudgetOverviewStatCards stats={overviewStats} loading={budgetList.loading} />
  );

  return (
    <FlowPageLayout
      activeRange={activeRange}
      setActiveRange={setActiveRange}
      rangeLabel={rangeLabel}
      flowTab={flowTab}
      setFlowTab={setFlowTab}
      onPrev={goPrev}
      onNext={goNext}
      onReset={resetOffset}
      rangeOptions={rangeOptions}
      loading={loading}
      headerActions={headerActions}
      floatingActions={
        <ExpenseQuickActions
          floating
          onAdd={handleAdd}
          onUpload={handleUpload}
          addLabel={t("budgets.addNew")}
          uploadLabel={t("navigation.upload")}
        />
      }
      showChart={isChartView}
      kpiSection={kpiSection}
      chartSection={
        // md:p-6 from AppCard.Content would add 24px on every side, so the md+ paddings are reset here.
        <ChartCard contentClassName="px-1 sm:px-2 md:px-1 pb-1 md:pb-1 pt-0 md:pt-0">
          <AppBarChart
            data={chartData}
            config={chartConfig}
            dataKeys={barDataKeys}
            xAxisKey="label"
            height={FLOW_PAGE_CHART_HEIGHT}
            className="px-0 py-0"
            chartMargin={BUDGET_CHART_MARGIN}
            yAxisProps={{ width: 34, tickMargin: 2 }}
            stacked
            barRadius={flowTab === "all" ? 0 : 4}
          />
        </ChartCard>
      }
      cardsSection={
        isChartView ? (
          <FlowExpenseCards
            data={cardData}
            loading={loading}
            flowTab={flowTab}
            onCardClick={(row) => navigate(`/expenses/edit/${row.id}`)}
            className="h-full"
            showSearch
          />
        ) : (
          <BudgetDetailsList
            budgetList={budgetList}
            onEditBudget={handleEdit}
            onAddBudget={handleAdd}
            onAfterDelete={budgetList.refresh}
          />
        )
      }
    />
  );
}

export default BudgetListPageView;
