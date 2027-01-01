import React, { useMemo, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { deleteExpenseAction } from "@/redux/expenses/expenses.actions";
import { ExpenseDeleteDialog } from "../components/dialogs/ExpenseDeleteDialog";
import {
  FlowPageLayout,
  FlowExpenseCards,
  FlowReportsToolbarButton,
  FlowViewModeToggle,
  FlowKpiCards,
} from "@/shared/components/flow";
import { AppBarChart } from "@/shared/components/chart/AppBarChart";
import { ChartCard } from "@/shared/components/chart/ChartCard";
import { ExpenseQuickActions } from "@/features/expenses/components";
import { useCashflowData } from "@/features/expenses/hooks/charts/useCashflowData";
import { useFlowViewMode } from "@/shared/hooks/flow/useFlowViewMode";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { FLOW_BAR_CHART_MARGIN, FLOW_PAGE_CHART_HEIGHT } from "@/config/chart/chartConfig";

export function CashflowPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useFlowViewMode("cashflow");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const isChartView = viewMode === "chart";
  const {
    activeRange, setActiveRange, rangeLabel, flowTab, setFlowTab,
    goNext, goPrev, resetOffset, rangeOptions, loading,
    chartData, cardData, totals, chartConfig, refresh,
  } = useCashflowData();

  const handleEdit = useCallback(
    (expense) => {
      if (expense?.id != null) navigate(`/expenses/edit/${expense.id}`);
    },
    [navigate],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await dispatch(deleteExpenseAction(deleteTarget.id));
    setDeleting(false);
    setDeleteTarget(null);
    refresh?.();
  }, [deleteTarget, dispatch, refresh]);

  const barDataKeys = useMemo(() => {
    if (flowTab === "inflow") return ["income"];
    if (flowTab === "outflow") return ["expense"];
    return ["income", "expense"];
  }, [flowTab]);

  const handleQuickAdd = useCallback(() => {
    navigate("/expenses/add");
  }, [navigate]);

  const handleQuickUpload = useCallback(() => {
    navigate("/upload/expenses");
  }, [navigate]);

  const headerActions = useMemo(
    () => (
      <div className="flex items-center gap-1.5 sm:gap-2">
        <FlowReportsToolbarButton to="/expenses/reports" ariaLabelKey="expenses.expenseReportsAria" />
        <FlowViewModeToggle value={viewMode} onChange={setViewMode} />
      </div>
    ),
    [viewMode, setViewMode],
  );

  const kpiSection = isChartView ? null : (
    <FlowKpiCards
      countLabel={t("flows.cashflow.transactions")}
      count={cardData.length}
      income={totals?.income}
      expense={totals?.expense}
      loading={loading}
    />
  );

  return (
    <>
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
          onAdd={handleQuickAdd}
          onUpload={handleQuickUpload}
        />
      }
      showChart={isChartView}
      kpiSection={kpiSection}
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
          onCardClick={(expense) => navigate(`/expenses/${expense.id}`)}
          onEdit={handleEdit}
          onDelete={setDeleteTarget}
          className="h-full"
          showSearch
        />
      }
    />

      <ExpenseDeleteDialog
        open={!!deleteTarget}
        expense={deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </>
  );
}

export default CashflowPage;
