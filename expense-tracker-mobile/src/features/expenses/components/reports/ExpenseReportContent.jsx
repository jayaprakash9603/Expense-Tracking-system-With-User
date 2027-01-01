import React from "react";
import { DEFAULT_EXPENSE_REPORT_VIEW_FILTERS } from "@/features/expenses/constants/expenseReportViewFilterDefaults";
import { useStandardExpenseColumns } from "@/features/expenses/hooks/list/useStandardExpenseColumns";
import { useExpenseReportContentModels } from "@/features/expenses/hooks/reports/useExpenseReportContentModels";
import { ExpenseReportSummaryAndCharts } from "./ExpenseReportSummaryAndCharts";
import { ExpenseReportGroupedPanel } from "./ExpenseReportGroupedPanel";
import { ExpenseReportSubtitle } from "./ExpenseReportSubtitle";

export function ExpenseReportContent({
  sectionReady,
  dailyRefreshing,
  categoryRefreshing,
  paymentRefreshing,
  reportCards,
  dailySpending,
  category,
  payment,
  groupedCashflowRaw,
  categoryRaw,
  paymentRaw,
  viewFilters = DEFAULT_EXPENSE_REPORT_VIEW_FILTERS,
  dailyTimeframe,
  onDailyTimeframeChange,
  dailyFlowType,
  onDailyFlowTypeChange,
  categoryTimeframe,
  onCategoryTimeframeChange,
  categoryFlowType,
  onCategoryFlowTypeChange,
  paymentTimeframe,
  onPaymentTimeframeChange,
  paymentFlowType,
  onPaymentFlowTypeChange,
}) {
  const {
    c,
    areaKeys,
    displayCategory,
    displayPayment,
    displayDaily,
    tooltipSelectedType,
    groupedReportViewMode,
    setGroupedReportViewMode,
    selectedGlobalIds,
    setSelectedGlobalIds,
    accordionGroups,
    accordionSectionTitleKey,
  } = useExpenseReportContentModels({
    reportCards,
    dailySpending,
    category,
    payment,
    groupedCashflowRaw,
    categoryRaw,
    paymentRaw,
    viewFilters,
    dailyFlowType,
  });

  const columns = useStandardExpenseColumns({ includeNet: false, includeCredit: true });

  return (
    <div className="w-full max-w-full space-y-6">
      <ExpenseReportSummaryAndCharts
        reportCards={c}
        summaryReady={sectionReady.daily && sectionReady.category}
        dailyReady={sectionReady.daily}
        categoryReady={sectionReady.category}
        paymentReady={sectionReady.payment}
        displayDaily={displayDaily}
        displayCategory={displayCategory}
        displayPayment={displayPayment}
        areaKeys={areaKeys}
        tooltipSelectedType={tooltipSelectedType}
        tagline={<ExpenseReportSubtitle />}
        dailyRefreshing={dailyRefreshing}
        categoryRefreshing={categoryRefreshing}
        paymentRefreshing={paymentRefreshing}
        dailyFlowType={dailyFlowType}
        onDailyFlowTypeChange={onDailyFlowTypeChange}
        dailyTimeframe={dailyTimeframe}
        onDailyTimeframeChange={onDailyTimeframeChange}
        categoryFlowType={categoryFlowType}
        onCategoryFlowTypeChange={onCategoryFlowTypeChange}
        categoryTimeframe={categoryTimeframe}
        onCategoryTimeframeChange={onCategoryTimeframeChange}
        paymentFlowType={paymentFlowType}
        onPaymentFlowTypeChange={onPaymentFlowTypeChange}
        paymentTimeframe={paymentTimeframe}
        onPaymentTimeframeChange={onPaymentTimeframeChange}
      />
      <ExpenseReportGroupedPanel
        ready={sectionReady.grouped}
        groupedReportViewMode={groupedReportViewMode}
        onGroupedReportViewModeChange={setGroupedReportViewMode}
        accordionSectionTitleKey={accordionSectionTitleKey}
        accordionGroups={accordionGroups}
        columns={columns}
        selectedGlobalIds={selectedGlobalIds}
        onSelectedGlobalIdsChange={setSelectedGlobalIds}
      />
    </div>
  );
}

export default ExpenseReportContent;
