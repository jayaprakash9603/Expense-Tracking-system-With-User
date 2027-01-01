import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useGroupedCashflow from "../hooks/useGroupedCashflow";
import useCategoryDistributionData from "../../categories/hooks/useCategoryDistributionData";
import usePaymentMethodsData from "../../payment-methods/hooks/usePaymentMethodsData";
import useExpenseReportLayout from "../hooks/useExpenseReportLayout";
import ReportHeader from "../../../components/ReportHeader";
import { SUB_FEATURE_KEYS } from "../../../config/featureCatalog";
import GroupedExpensesAccordion from "../../../components/GroupedExpensesAccordion";
import SharedOverviewCards from "../../../components/charts/SharedOverviewCards";
import CategoryBreakdownChart from "../../../pages/Dashboard/CategoryBreakdownChart";
import PaymentMethodChart from "../../../pages/Dashboard/PaymentMethodChart";
import DailySpendingChart from "../../../pages/Dashboard/DailySpendingChart";
import DailySpendingDrilldownDrawer from "../../../components/charts/DailySpendingDrilldownDrawer";
import ExpenseReportCustomizationModal from "../../../components/ExpenseReportCustomizationModal";
import {
  normalizeFlowTypeForChart,
  buildDailySpendingByBucket,
} from "../../../utils/charts/dailySpendingAggregation";
import {
  ReportHeaderSkeleton,
  OverviewCardSkeleton,
  PieChartSkeleton,
  AccordionSkeleton,
  ChartSkeleton,
} from "../../../components/skeletons/CommonSkeletons";
import { DailySpendingSkeleton } from "../../../pages/Dashboard";
import { getChartColors } from "../../../utils/charts/chartColors";
import { useTheme } from "../../../hooks/useTheme";
import { Stack } from "@mui/material";
import { getAccentFunctionalIcon } from "../../../utils/ui/iconMapping";
import ReportFilterDrawer from "../../../components/reportFilters/ReportFilterDrawer";
import useExpenseReportFilters from "../../reports/hooks/reportFilters/useExpenseReportFilters";
import AllSectionsHiddenCard from "../../../components/common/AllSectionsHiddenCard";
import ReportActionsMenu, {
  createDefaultReportMenuItems,
} from "../../../components/common/ReportActionsMenu";
import "../../payment-methods/styles/PaymentReport.css";

const COLORS = getChartColors(12);

export default function CombinedExpenseReport() {
  const { friendId } = useParams();
  const navigate = useNavigate();
  const { colors, mode } = useTheme();

  const layoutConfig = useExpenseReportLayout();

  const allSectionsHidden = layoutConfig.visibleSections.length === 0;

  const [customizationOpen, setCustomizationOpen] = useState(false);

  const [categoryTimeframe, setCategoryTimeframe] = useState("this_month");
  const [categoryFlowType, setCategoryFlowType] = useState("loss");
  const [paymentMethodTimeframe, setPaymentMethodTimeframe] =
    useState("this_month");
  const [paymentMethodFlowType, setPaymentMethodFlowType] = useState("loss");

  const {
    timeframe,
    setTimeframe,
    flowType,
    setFlowType,
    loading,
    error,
    rawData,
    summary,
    methodsData,
    refetch,
    dateRange,
    setCustomDateRange,
    resetDateRange,
    isCustomRange,
  } = useGroupedCashflow({ friendId, skip: allSectionsHidden });

  const {
    filterDefaults: baseExpenseFilterDefaults,
    filterValues,
    sections: expenseFilterSections,
    isFilterOpen,
    openFilters,
    closeFilters,
    handleApplyFilters,
    handleResetFilters,
    filtersActive,
    filteredMethodsData,
    filteredExpenseSummary,
  } = useExpenseReportFilters({
    timeframe,
    flowType,
    setTimeframe,
    setFlowType,
    dateRange,
    setCustomDateRange,
    resetDateRange,
    isCustomRange,
    methodsData,
    summary,
  });

  const categoryVisible = layoutConfig.visibleSections.some(
    (s) => s.id === "category-breakdown"
  );
  const { distribution: categoryDistribution, loading: categoryLoading } =
    useCategoryDistributionData({
      timeframe: categoryTimeframe,
      flowType: categoryFlowType,
      refreshTrigger: rawData,
      skip: allSectionsHidden || !categoryVisible,
    });

  const paymentVisible = layoutConfig.visibleSections.some(
    (s) => s.id === "payment-methods"
  );
  const {
    data: paymentMethodsData,
    rawData: paymentMethodsRawData,
    loading: paymentMethodsLoading,
  } = usePaymentMethodsData({
    timeframe: paymentMethodTimeframe,
    flowType: paymentMethodFlowType,
    refreshTrigger: rawData,
    skip: allSectionsHidden || !paymentVisible,
  });

  const handleBack = () => {
    if (friendId && friendId !== "undefined") {
      navigate(`/friends/expenses/${friendId}`);
    } else if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate("/expenses");
    }
  };

  const handleExport = () => {

    console.log(
      "Export triggered for timeframe",
      timeframe,
      "flowType",
      flowType
    );

  };

  const chartTimeframe = useMemo(() => {
    switch (timeframe) {
      case "week":
        return "this_week";
      case "month":
        return "this_month";
      case "quarter":
        return "quarter";
      case "year":
        return "this_year";
      case "last_year":
        return "last_year";
      case "all_time":
        return "all_time";
      case "all":
        return "all_time";
      default:
        return "this_month";
    }
  }, [timeframe]);

  const chartSelectedType = useMemo(() => {
    return normalizeFlowTypeForChart(flowType);
  }, [flowType]);

  const dailySpendingData = useMemo(() => {
    return buildDailySpendingByBucket(
      (Array.isArray(filteredMethodsData) ? filteredMethodsData : []).map(
        (m) => ({
          name: m?.method,
          expenses: m?.expenses,
        })
      )
    );
  }, [filteredMethodsData]);

  const [dailyDrawerOpen, setDailyDrawerOpen] = useState(false);
  const [dailySelectedPoint, setDailySelectedPoint] = useState(null);

  const handleDailyPointClick = useCallback((point) => {
    setDailySelectedPoint(point);
    setDailyDrawerOpen(true);
  }, []);

  const handleCloseDailyDrawer = useCallback(() => {
    setDailyDrawerOpen(false);
  }, []);

  const isSectionVisible = (sectionId) => {
    const section = layoutConfig.visibleSections.find(
      (s) => s.id === sectionId
    );
    return Boolean(section);
  };

  const reportHeaderActions = (
    <ReportActionsMenu
      exportFeatureKey={SUB_FEATURE_KEYS.EXPENSES_EXPORT}
      menuItems={createDefaultReportMenuItems({
        onExport: handleExport,
        onCustomize: () => setCustomizationOpen(true),
        customizeLabel: "Customize Report",
      })}
    />
  );

  if (allSectionsHidden) {
    return (
      <div
        className="payment-methods-report"
        style={{
          background: colors.secondary_bg,
          minHeight: "100vh-100px",
          padding: "0",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 20,
            background: colors.secondary_bg,
            paddingLeft: "24px",
            paddingRight: "24px",
          }}
        >
          <ReportHeader
            className="payment-methods-header"
            title={
              <Stack direction="row" alignItems="center" spacing={1}>
                {getAccentFunctionalIcon("bill", colors.primary_accent, { sx: { fontSize: 28 } })}
                <span>Expenses Report</span>
              </Stack>
            }
            subtitle="Expenses grouped together"
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            onBack={handleBack}
            flowType={flowType}
            onFlowTypeChange={setFlowType}
            onExport={handleExport}
            exportFeatureKey={SUB_FEATURE_KEYS.EXPENSES_EXPORT}
            onCustomize={() => setCustomizationOpen(true)}
            showFilterButton={false}
          />
        </div>
        <div style={{ padding: "24px" }}>
          <AllSectionsHiddenCard
            title="All Report Sections Hidden"
            message="You've hidden all sections from this expense report. Click the button below or use the menu to customize and restore sections."
            onCustomize={() => setCustomizationOpen(true)}
            customizeButtonLabel="Customize Report"
            height={280}
          />
        </div>

        <ExpenseReportCustomizationModal
          open={customizationOpen}
          onClose={() => setCustomizationOpen(false)}
          sections={layoutConfig.sections}
          onToggleSection={layoutConfig.toggleSection}
          onReorderSections={layoutConfig.reorderSections}
          onResetLayout={layoutConfig.resetLayout}
          onSaveLayout={layoutConfig.saveLayout}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div
        className="payment-methods-report"
        style={{
          background: colors.secondary_bg,
          minHeight: "100vh-100px",
          padding: "0",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 20,
            background: colors.secondary_bg,
            paddingLeft: "24px",
            paddingRight: "24px",
          }}
        >
          <ReportHeaderSkeleton />
        </div>
        <div style={{ padding: "0 24px 24px 24px" }}>
          <div
            className="charts-grid"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
            {layoutConfig.visibleSections.map((section) => {
              switch (section.id) {
                case "overview-cards":
                  return (
                    <div
                      key={section.id}
                      className="payment-overview-cards"
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(240px, 1fr))",
                        gap: "16px",
                      }}
                    >
                      {[1, 2, 3, 4].map((i) => (
                        <OverviewCardSkeleton key={i} />
                      ))}
                    </div>
                  );
                case "daily-spending":
                  return (
                    <div key={section.id} className="chart-row full-width">
                      <DailySpendingSkeleton height={260} />
                    </div>
                  );
                case "category-breakdown": {
                  const catIdx = layoutConfig.visibleSections.findIndex(
                    (s) => s.id === "category-breakdown"
                  );
                  const pmIdx = layoutConfig.visibleSections.findIndex(
                    (s) => s.id === "payment-methods"
                  );
                  const pmVisible = pmIdx !== -1;
                  const adjacent = pmVisible && Math.abs(catIdx - pmIdx) === 1;

                  if (adjacent && pmIdx < catIdx) return null;

                  if (adjacent && pmIdx > catIdx) {
                    return (
                      <div
                        key="skeleton-cat-pay"
                        className="chart-row"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "24px",
                        }}
                      >
                        <PieChartSkeleton height={360} chipCount={7} />
                        <PieChartSkeleton height={360} chipCount={7} />
                      </div>
                    );
                  }

                  return (
                    <div key={section.id} className="chart-row full-width">
                      <PieChartSkeleton height={360} chipCount={7} />
                    </div>
                  );
                }
                case "payment-methods": {
                  const pmIdx2 = layoutConfig.visibleSections.findIndex(
                    (s) => s.id === "payment-methods"
                  );
                  const catIdx2 = layoutConfig.visibleSections.findIndex(
                    (s) => s.id === "category-breakdown"
                  );
                  const catVisible2 = catIdx2 !== -1;
                  const adjacent2 =
                    catVisible2 && Math.abs(catIdx2 - pmIdx2) === 1;

                  if (adjacent2 && catIdx2 < pmIdx2) return null;

                  if (adjacent2 && pmIdx2 < catIdx2) {
                    return (
                      <div
                        key="skeleton-pay-cat"
                        className="chart-row"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "24px",
                        }}
                      >
                        <PieChartSkeleton height={360} chipCount={7} />
                        <PieChartSkeleton height={360} chipCount={7} />
                      </div>
                    );
                  }

                  return (
                    <div key={section.id} className="chart-row full-width">
                      <PieChartSkeleton height={360} chipCount={7} />
                    </div>
                  );
                }
                case "expenses-accordion":
                  return (
                    <div key={section.id} className="chart-row full-width">
                      <AccordionSkeleton items={8} />
                    </div>
                  );
                default:
                  return null;
              }
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="payment-methods-report"
      style={{
        background: colors.secondary_bg,
        minHeight: "100vh-100px",
        padding: "0",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: colors.secondary_bg,
          paddingLeft: "24px",
          paddingRight: "24px",
        }}
      >
        <ReportHeader
          className="payment-methods-header"
          title={
            <Stack direction="row" alignItems="center" spacing={1}>
              {getAccentFunctionalIcon("bill", colors.primary_accent, { sx: { fontSize: 28 } })}
              <span>Expenses Report</span>
            </Stack>
          }
          subtitle="Expenses grouped together"
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          onFilter={openFilters}
          onBack={handleBack}
          flowType={flowType}
          onFlowTypeChange={setFlowType}
          dateRangeProps={{
            fromDate: dateRange?.fromDate,
            toDate: dateRange?.toDate,
            onApply: setCustomDateRange,
            onReset: resetDateRange,
          }}
          isCustomRangeActive={isCustomRange}
          showFilterButton={expenseFilterSections.length > 0}
          filterButtonLabel="Filter"
          isFilterActive={filtersActive}
          onExport={handleExport}
          exportFeatureKey={SUB_FEATURE_KEYS.EXPENSES_EXPORT}
          onCustomize={() => setCustomizationOpen(true)}
        />
      </div>

      <div style={{ padding: "0 24px 24px 24px" }}>
        {error && (
          <div
            style={{
              color: "#ff6b6b",
              marginBottom: 16,
              padding: "12px 16px",
              background:
                mode === "dark"
                  ? "rgba(255, 107, 107, 0.1)"
                  : "rgba(255, 107, 107, 0.15)",
              borderRadius: "8px",
              border: `1px solid ${
                mode === "dark"
                  ? "rgba(255, 107, 107, 0.3)"
                  : "rgba(255, 107, 107, 0.4)"
              }`,
            }}
          >
            <div>Expenses Error: {error}</div>
          </div>
        )}

        <div
          className="charts-grid"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          }}
        >
          {layoutConfig.visibleSections.map((section) => {

            switch (section.id) {
              case "overview-cards":
                return (
                  <SharedOverviewCards
                    key={section.id}
                    data={filteredMethodsData}
                    mode="expenses"
                  />
                );

              case "daily-spending":
                return (
                  <div
                    key={section.id}
                    className="chart-row"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr",
                      gap: "24px",
                    }}
                  >
                    <DailySpendingChart
                      data={dailySpendingData}
                      timeframe={chartTimeframe}
                      selectedType={chartSelectedType}
                      hideControls
                      showBothTypesWhenAll
                      height={260}
                      loading={loading}
                      title="Daily Spending Pattern"
                      onPointClick={handleDailyPointClick}
                    />

                    <DailySpendingDrilldownDrawer
                      open={dailyDrawerOpen}
                      onClose={handleCloseDailyDrawer}
                      point={dailySelectedPoint}
                      hideBudgetBreakdown
                      showTypeTabs
                      defaultTypeTab={flowType === "gain" ? "gain" : "loss"}
                    />
                  </div>
                );

              case "category-breakdown":

                const categoryIndex = layoutConfig.visibleSections.findIndex(
                  (s) => s.id === "category-breakdown"
                );
                const paymentIndex = layoutConfig.visibleSections.findIndex(
                  (s) => s.id === "payment-methods"
                );
                const isPaymentVisible = paymentIndex !== -1;
                const areAdjacent =
                  isPaymentVisible &&
                  Math.abs(categoryIndex - paymentIndex) === 1;

                if (areAdjacent && paymentIndex < categoryIndex) {
                  return null;
                }

                if (areAdjacent && paymentIndex > categoryIndex) {
                  return (
                    <div
                      key="category-payment-row"
                      className="chart-row"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "24px",
                      }}
                    >
                      <CategoryBreakdownChart
                        data={categoryDistribution}
                        timeframe={categoryTimeframe}
                        onTimeframeChange={setCategoryTimeframe}
                        flowType={categoryFlowType}
                        onFlowTypeChange={setCategoryFlowType}
                        loading={categoryLoading}
                        skeleton={
                          loading ? (
                            <ChartSkeleton
                              height={480}
                              variant="pie"
                              noHeader
                            />
                          ) : null
                        }
                      />
                      <PaymentMethodChart
                        data={paymentMethodsData}
                        rawData={paymentMethodsRawData}
                        timeframe={paymentMethodTimeframe}
                        onTimeframeChange={setPaymentMethodTimeframe}
                        flowType={paymentMethodFlowType}
                        onFlowTypeChange={setPaymentMethodFlowType}
                        loading={paymentMethodsLoading}
                        skeleton={
                          loading ? (
                            <ChartSkeleton
                              height={480}
                              variant="pie"
                              noHeader
                            />
                          ) : null
                        }
                      />
                    </div>
                  );
                }

                return (
                  <div
                    key={section.id}
                    className="chart-row"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr",
                      gap: "24px",
                    }}
                  >
                    <CategoryBreakdownChart
                      data={categoryDistribution}
                      timeframe={categoryTimeframe}
                      onTimeframeChange={setCategoryTimeframe}
                      flowType={categoryFlowType}
                      onFlowTypeChange={setCategoryFlowType}
                      loading={categoryLoading}
                      skeleton={
                        loading ? (
                          <ChartSkeleton height={480} variant="pie" noHeader />
                        ) : null
                      }
                    />
                  </div>
                );

              case "payment-methods":

                const pmIndex = layoutConfig.visibleSections.findIndex(
                  (s) => s.id === "payment-methods"
                );
                const catIndex = layoutConfig.visibleSections.findIndex(
                  (s) => s.id === "category-breakdown"
                );
                const isCatVisible = catIndex !== -1;
                const alreadyRenderedWithCategory =
                  isCatVisible &&
                  Math.abs(catIndex - pmIndex) === 1 &&
                  catIndex < pmIndex;

                if (alreadyRenderedWithCategory) {
                  return null;
                }

                const shouldRenderTogether =
                  isCatVisible &&
                  Math.abs(catIndex - pmIndex) === 1 &&
                  pmIndex < catIndex;

                if (shouldRenderTogether) {
                  return (
                    <div
                      key="payment-category-row"
                      className="chart-row"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "24px",
                      }}
                    >
                      <PaymentMethodChart
                        data={paymentMethodsData}
                        rawData={paymentMethodsRawData}
                        timeframe={paymentMethodTimeframe}
                        onTimeframeChange={setPaymentMethodTimeframe}
                        flowType={paymentMethodFlowType}
                        onFlowTypeChange={setPaymentMethodFlowType}
                        loading={paymentMethodsLoading}
                        skeleton={
                          loading ? (
                            <ChartSkeleton
                              height={480}
                              variant="pie"
                              noHeader
                            />
                          ) : null
                        }
                      />
                      <CategoryBreakdownChart
                        data={categoryDistribution}
                        timeframe={categoryTimeframe}
                        onTimeframeChange={setCategoryTimeframe}
                        flowType={categoryFlowType}
                        onFlowTypeChange={setCategoryFlowType}
                        loading={categoryLoading}
                        skeleton={
                          loading ? (
                            <ChartSkeleton
                              height={480}
                              variant="pie"
                              noHeader
                            />
                          ) : null
                        }
                      />
                    </div>
                  );
                }

                return (
                  <div
                    key={section.id}
                    className="chart-row"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr",
                      gap: "24px",
                    }}
                  >
                    <PaymentMethodChart
                      data={paymentMethodsData}
                      rawData={paymentMethodsRawData}
                      timeframe={paymentMethodTimeframe}
                      onTimeframeChange={setPaymentMethodTimeframe}
                      flowType={paymentMethodFlowType}
                      onFlowTypeChange={setPaymentMethodFlowType}
                      loading={paymentMethodsLoading}
                      skeleton={
                        loading ? (
                          <ChartSkeleton height={480} variant="pie" noHeader />
                        ) : null
                      }
                    />
                  </div>
                );

              case "expenses-accordion":
                return (
                  <div
                    key={section.id}
                    className="chart-row full-width"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr",
                      gap: "24px",
                    }}
                  >
                    <GroupedExpensesAccordion
                      methods={filteredMethodsData}
                      summary={filteredExpenseSummary}
                    />
                  </div>
                );

              default:
                return null;
            }
          })}
        </div>
      </div>

      <ExpenseReportCustomizationModal
        open={customizationOpen}
        onClose={() => setCustomizationOpen(false)}
        sections={layoutConfig.sections}
        onToggleSection={layoutConfig.toggleSection}
        onReorderSections={layoutConfig.reorderSections}
        onResetLayout={layoutConfig.resetLayout}
        onSaveLayout={layoutConfig.saveLayout}
      />

      <ReportFilterDrawer
        open={isFilterOpen}
        onClose={closeFilters}
        sections={expenseFilterSections}
        values={filterValues}
        initialValues={baseExpenseFilterDefaults}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />
    </div>
  );
}
