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
import { BudgetOverviewPage } from "../components/overview/BudgetOverviewPage";
import { toBudgetCardModel } from "@/domain/budgets/budget.transformers";
import { FLOW_BAR_CHART_MARGIN, FLOW_PAGE_CHART_HEIGHT } from "@/config/chart/chartConfig";

export function BudgetListPageView() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useFlowViewMode("budgets");
  const budgetList = useBudgetList({ transformItem: toBudgetCardModel });

  const handleAdd = useCallback(() => navigate("/budgets/add"), [navigate]);
  const handleEdit = useCallback((id) => navigate(`/budgets/edit/${id}`), [navigate]);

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

  if (viewMode === "details") {
    return (
      <BudgetOverviewPage
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        budgetList={budgetList}
        overviewStats={overviewStats}
        onAddBudget={handleAdd}
        onEditBudget={handleEdit}
        onAfterDelete={budgetList.refresh}
      />
    );
  }

  return <BudgetChartView viewMode={viewMode} onViewModeChange={setViewMode} />;
}

function BudgetChartView({ viewMode, onViewModeChange }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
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

  const barDataKeys = useMemo(() => {
    if (flowTab === "inflow") return ["income"];
    if (flowTab === "outflow") return ["expense"];
    return ["income", "expense"];
  }, [flowTab]);

  const headerActions = useMemo(
    () => (
      <div className="flex items-center gap-1.5 sm:gap-2">
        <FlowReportsToolbarButton to="/budget/reports" />
        <FlowViewModeToggle value={viewMode} onChange={onViewModeChange} />
      </div>
    ),
    [viewMode, onViewModeChange],
  );

  const handleAdd = useCallback(() => navigate("/budgets/add"), [navigate]);
  const handleUpload = useCallback(() => navigate("/upload/budgets"), [navigate]);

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
      chartSection={
        <ChartCard contentClassName="px-1 sm:px-2 pb-2 pt-0">
          <AppBarChart
            data={chartData}
            config={chartConfig}
            dataKeys={barDataKeys}
            xAxisKey="label"
            height={FLOW_PAGE_CHART_HEIGHT}
            className="px-0 py-1"
            chartMargin={FLOW_BAR_CHART_MARGIN}
            yAxisProps={{ width: 34, tickMargin: 2 }}
            stacked
            barRadius={flowTab === "all" ? 0 : 4}
          />
        </ChartCard>
      }
      cardsSection={
        <FlowExpenseCards
          data={cardData}
          loading={loading}
          flowTab={flowTab}
          onCardClick={(row) => navigate(`/expenses/edit/${row.id}`)}
          className="h-full"
          showSearch
        />
      }
    />
  );
}

export default BudgetListPageView;
