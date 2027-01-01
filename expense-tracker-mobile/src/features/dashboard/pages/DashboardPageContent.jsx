import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, Receipt, CreditCard, PiggyBank } from "lucide-react";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { ContentSection } from "@/shared/components/layout/ContentSection";
import { SummaryCard, SummaryCardGrid, SummaryCardSkeleton } from "@/shared/components/display/SummaryCard";
import { SectionCustomizationModal } from "@/shared/components/customization/SectionCustomizationModal";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useDashboardContext } from "@/features/dashboard/context/DashboardContext";
import { buildDashboardKpiMetrics } from "@/features/dashboard/utils/dashboardKpiMetrics";
import { useDashboardLayout } from "@/features/dashboard/hooks/layout/useDashboardLayout";
import { DashboardHeader } from "@/features/dashboard/components/header/DashboardHeader";
import { QuickAccess } from "@/features/dashboard/components/quick-access/QuickAccess";
import { ApplicationOverview } from "@/features/dashboard/components/sections/ApplicationOverview";
import { DailySpendingSection } from "@/features/dashboard/components/sections/DailySpendingSection";
import { CategoryBreakdownSection } from "@/features/dashboard/components/sections/CategoryBreakdownSection";
import { PaymentMethodSection } from "@/features/dashboard/components/sections/PaymentMethodSection";
import { RecentTransactions } from "@/features/dashboard/components/sections/RecentTransactions";
import { BudgetOverviewSection } from "@/features/dashboard/components/sections/BudgetOverviewSection";
import { MonthlyComparisonChart } from "@/shared/components/charts/dashboard/MonthlyComparisonChart";
import { Button } from "@/shared/components/app-shadcn";
import { DeferredMount } from "@/shared/components/layout/DeferredMount";
import { cn } from "@/lib/utils";
import {
  buildDashboardLayoutGroups,
  getDashboardColSpan,
  getDashboardRowCols,
} from "@/features/dashboard/utils/dashboardLayoutGroups";

const SECTION_COMPONENTS = {
  metrics: MetricsSection,
  "daily-spending": () => <DailySpendingSection />,
  "quick-access": () => <QuickAccess />,
  "summary-overview": () => <ApplicationOverview />,
  "category-breakdown": () => <CategoryBreakdownSection />,
  "monthly-trend": MonthlyTrendSection,
  "payment-methods": () => <PaymentMethodSection />,
  "recent-transactions": () => <RecentTransactions />,
  "budget-overview": () => <BudgetOverviewSection />,
};

const KPI_VARIANTS = ["blue", "purple", "amber", "rose"];

function MetricsSection() {
  const { t } = useLanguage();
  const { summaryData, summaryLoading } = useDashboardContext();

  if (summaryLoading) {
    return (
      <SummaryCardGrid>
        {KPI_VARIANTS.map((variant) => (
          <SummaryCardSkeleton key={variant} variant={variant} />
        ))}
      </SummaryCardGrid>
    );
  }

  const metrics = buildDashboardKpiMetrics(summaryData || {});

  return (
    <SummaryCardGrid>
      <SummaryCard
        title={t("dashboard.totalBalance")}
        rawAmount={metrics.totalBalance.amount}
        percentage={metrics.totalBalance.percentage}
        trendDirection={metrics.totalBalance.trendDirection}
        icon={Wallet}
        variant="blue"
      />
      <SummaryCard
        title={t("dashboard.monthlySpending")}
        rawAmount={metrics.monthlySpending.amount}
        percentage={metrics.monthlySpending.percentage}
        trendDirection={metrics.monthlySpending.trendDirection}
        icon={Receipt}
        variant="purple"
      />
      <SummaryCard
        title={t("analytics.creditDue")}
        rawAmount={metrics.creditDue.amount}
        percentage={metrics.creditDue.percentage}
        trendDirection={metrics.creditDue.trendDirection}
        icon={CreditCard}
        variant="amber"
      />
      <SummaryCard
        title={t("dashboard.creditBillPaid")}
        rawAmount={metrics.creditBillPaid.amount}
        percentage={metrics.creditBillPaid.percentage}
        trendDirection={metrics.creditBillPaid.trendDirection}
        icon={PiggyBank}
        variant="rose"
      />
    </SummaryCardGrid>
  );
}

function MonthlyTrendSection() {
  return (
    <div className="w-full">
      <MonthlyComparisonChart />
    </div>
  );
}

const SECTION_FALLBACK = (
  <div className="h-40 w-full rounded-xl bg-muted skeleton-shimmer" aria-busy="true" />
);

export function DashboardPageContent() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { forceRefresh } = useDashboardContext();
  const layoutConfig = useDashboardLayout();
  const [customizationOpen, setCustomizationOpen] = useState(false);

  const layoutGroups = useMemo(
    () => buildDashboardLayoutGroups(layoutConfig.visibleSections),
    [layoutConfig.visibleSections],
  );

  const sectionFrames = useMemo(
    () =>
      new Map(
        layoutGroups
          .flatMap((group) => group.sections)
          .map((section, index) => [section.id, index + 1]),
      ),
    [layoutGroups],
  );

  return (
    <PageContainer>
      <ContentSection>
        <DashboardHeader
          onRefresh={forceRefresh}
          onExport={() => navigate("/reports")}
          onCustomize={() => setCustomizationOpen(true)}
        />
      </ContentSection>

      {layoutGroups.map((group, idx) => {
        if (group.type === "full") {
          const section = group.sections[0];
          const Component = SECTION_COMPONENTS[section.id];
          if (!Component) return null;
          return (
            <ContentSection key={section.id}>
              <DeferredMount frames={sectionFrames.get(section.id)} fallback={SECTION_FALLBACK}>
                <Component />
              </DeferredMount>
            </ContentSection>
          );
        }

        const stretchRow = group.sections.length > 1;

        return (
          <ContentSection key={`row-${idx}`}>
            <div
              className={cn(
                "grid items-stretch gap-4 md:gap-6",
                getDashboardRowCols(group.sections),
              )}
            >
              {group.sections.map((section) => {
                const Component = SECTION_COMPONENTS[section.id];
                if (!Component) return null;
                return (
                  <div
                    key={section.id}
                    className={cn(
                      stretchRow && "h-full min-h-0",
                      getDashboardColSpan(section, group.sections),
                    )}
                  >
                    <div className={cn(stretchRow && "h-full min-h-0 [&>*]:h-full")}>
                      <DeferredMount frames={sectionFrames.get(section.id)} fallback={SECTION_FALLBACK}>
                        <Component />
                      </DeferredMount>
                    </div>
                  </div>
                );
              })}
            </div>
          </ContentSection>
        );
      })}

      {layoutConfig.visibleSections.length === 0 && (
        <ContentSection>
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-lg font-semibold mb-2">{t("dashboard.allSectionsHidden")}</p>
            <p className="text-sm text-muted-foreground mb-4">{t("dashboard.restoreSections")}</p>
            <Button type="button" onClick={() => setCustomizationOpen(true)}>
              {t("dashboard.customize")}
            </Button>
          </div>
        </ContentSection>
      )}

      <SectionCustomizationModal
        open={customizationOpen}
        onOpenChange={setCustomizationOpen}
        sections={layoutConfig.sections}
        onSaveLayout={layoutConfig.saveLayout}
        onResetLayout={layoutConfig.resetLayout}
      />
    </PageContainer>
  );
}
