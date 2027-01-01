import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { Search, PiggyBank, ArrowUpDown, TrendingUp, Plus } from "lucide-react";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { ContentSection } from "@/shared/components/layout/ContentSection";
import { FlowViewModeToggle } from "@/shared/components/flow";
import { BudgetOverviewStatCards } from "@/features/budgets/components/overview/BudgetOverviewStatCards";
import { BudgetCard } from "@/features/budgets/components/list/BudgetCard";
import { ConfirmDialog } from "@/shared/components/overlay/ConfirmDialog";
import { deleteBudgetAction } from "@/redux/budgets/budgets.actions";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { AppInput } from "@/shared/components/form/AppInput";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppIcon } from "@/shared/components/display/AppIcon";
import { AppSelect } from "@/shared/components/form/AppSelect";
import { DatePickerField } from "@/shared/components/form/DatePickerField";
import { LoadingSpinner } from "@/shared/components/feedback/LoadingSpinner";
import { ResponsiveGrid } from "@/shared/components/layout/ResponsiveGrid";
import { BUDGET_SCROLL_CHUNK_SIZE } from "@/features/budgets/config/budgetConfig";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import dayjs from "dayjs";

export function BudgetOverviewPage({
  viewMode,
  onViewModeChange,
  budgetList,
  overviewStats,
  onAddBudget,
  onEditBudget,
  onAfterDelete,
}) {
  const { t } = useLanguage();
  const dispatch = useDispatch();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [filterDate, setFilterDate] = useState("");
  
  const {
    items,
    loading,
    search,
    setSearch,
    sort,
    setSort,
    toggleSort,
  } = budgetList;

  const [visibleCount, setVisibleCount] = useState(BUDGET_SCROLL_CHUNK_SIZE);

  useEffect(() => {
    setVisibleCount(BUDGET_SCROLL_CHUNK_SIZE);
  }, [items.length, search, sort.field, sort.order, activeTab, filterDate]);

  const { activeItemsCount, expiredItemsCount } = useMemo(() => {
    const now = new Date();
    let active = 0;
    items.forEach((b) => {
      if (new Date(b.endDate) >= now) active += 1;
    });
    return { activeItemsCount: active, expiredItemsCount: items.length - active };
  }, [items]);

  const filteredItems = useMemo(() => {
    let result = items;
    const now = new Date();

    // Tab filter
    if (activeTab === "active") {
      result = result.filter(b => new Date(b.endDate) >= now);
    } else if (activeTab === "expired") {
      result = result.filter(b => new Date(b.endDate) < now);
    }

    // Date filter
    if (filterDate) {
      const fDate = dayjs(filterDate);
      result = result.filter(b => {
        const start = dayjs(b.startDate);
        const end = dayjs(b.endDate);
        return (start.isBefore(fDate, "day") || start.isSame(fDate, "day")) && 
               (end.isAfter(fDate, "day") || end.isSame(fDate, "day"));
      });
    }

    return result;
  }, [items, activeTab, filterDate]);

  const displayedItems = useMemo(
    () => filteredItems.slice(0, Math.min(visibleCount, filteredItems.length)),
    [filteredItems, visibleCount],
  );

  const hasMoreInList = visibleCount < filteredItems.length;
  const isEmpty = filteredItems.length === 0 && !search && !filterDate;
  const isSearchEmpty = filteredItems.length === 0 && (!!search || !!filterDate);

  const handleBudgetScroll = useCallback(
    (e) => {
      const el = e.currentTarget;
      const thresholdPx = 96;
      const nearBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight < thresholdPx;
      if (!nearBottom) return;
      setVisibleCount((c) => {
        if (c >= filteredItems.length) return c;
        return Math.min(c + BUDGET_SCROLL_CHUNK_SIZE, filteredItems.length);
      });
    },
    [filteredItems.length],
  );

  const handleDelete = useCallback(async () => {
    if (!deleteTarget?.id) return;
    await dispatch(deleteBudgetAction(deleteTarget.id));
    setDeleteTarget(null);
    onAfterDelete?.();
  }, [deleteTarget, dispatch, onAfterDelete]);

  if (loading && items.length === 0) {
    return (
      <PageContainer>
        <LoadingSpinner size="lg" className="mt-20" />
      </PageContainer>
    );
  }

  return (
    <>
      <PageContainer className="relative flex min-h-0 flex-col overflow-y-visible pb-4 pt-2 md:pt-3 lg:pt-3 xl:pt-4">
        {/* Floating Add Button */}
        <div className="pointer-events-none fixed bottom-20 right-4 z-40 md:bottom-6 md:right-6">
          <div className="pointer-events-auto">
            <AppButton 
              onClick={onAddBudget} 
              size="icon" 
              className="h-14 w-14 rounded-full shadow-lg bg-blue-500 hover:bg-blue-600 border-0"
              aria-label={t("budgets.addNew")}
            >
              <Plus className="h-6 w-6 text-white" />
            </AppButton>
          </div>
        </div>

        <div className="mb-3 flex justify-end">
          <FlowViewModeToggle value={viewMode} onChange={onViewModeChange} />
        </div>

        <ContentSection>
          <BudgetOverviewStatCards stats={overviewStats} loading={loading} />
        </ContentSection>

        {/* Tabs */}
        <div className="mb-4 bg-card border border-border rounded-xl p-1 shadow-sm">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 h-12 bg-transparent">
              <TabsTrigger 
                value="all" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none rounded-none py-2"
              >
                All ({items.length})
              </TabsTrigger>
              <TabsTrigger 
                value="active" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none rounded-none py-2"
              >
                Active ({activeItemsCount})
              </TabsTrigger>
              <TabsTrigger 
                value="expired" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none rounded-none py-2"
              >
                Expired ({expiredItemsCount})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Filters */}
        <div className="mb-4 bg-card border border-border rounded-xl p-3 shadow-sm flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <AppIcon icon={Search} color="muted" size="sm" className="absolute left-3 top-1/2 -translate-y-1/2" />
            <AppInput
              placeholder="Search by name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 w-full"
            />
          </div>
          <div className="flex flex-1 gap-2">
            <div className="flex-1">
              <DatePickerField
                value={filterDate}
                onChange={setFilterDate}
                placeholder="Filter by Date"
                className="space-y-0"
              />
            </div>
            <div className="w-[140px]">
              <AppSelect
                value={sort.field}
                onChange={(val) => setSort(prev => ({ ...prev, field: val }))}
                options={[
                  { value: "name", label: "Name" },
                  { value: "amount", label: "Amount" },
                  { value: "spent", label: "Spent" },
                  { value: "startDate", label: "Date" },
                ]}
                placeholder="Sort By"
                triggerClassName="h-10 bg-muted/50"
              />
            </div>
            <AppButton variant="outline" size="icon" onClick={() => toggleSort(sort.field)} className="h-10 w-10 shrink-0 bg-[#3ab5a4] text-white hover:bg-[#2d9a8a] hover:text-white border-0">
              <AppIcon icon={ArrowUpDown} color="inherit" size="sm" />
            </AppButton>
          </div>
        </div>

        {isEmpty ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <TrendingUp className="h-16 w-16 text-muted-foreground/60" />
            <p className="text-muted-foreground font-medium">No budgets found. Create your first budget!</p>
            <AppButton onClick={onAddBudget} className="bg-[#3ab5a4] hover:bg-[#2d9a8a] text-white mt-2 px-6">
              <Plus className="mr-2 h-4 w-4" />
              Create Budget
            </AppButton>
          </div>
        ) : null}

        {isSearchEmpty && !isEmpty ? (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <Search className="h-12 w-12 text-muted-foreground/40" />
            <p className="text-muted-foreground">No matching budgets found</p>
            <div className="flex gap-2">
              <AppButton variant="outline" onClick={() => setSearch("")}>Clear Search</AppButton>
              {filterDate && <AppButton variant="outline" onClick={() => setFilterDate("")}>Clear Date</AppButton>}
            </div>
          </div>
        ) : null}

        {!isEmpty && !isSearchEmpty ? (
          <div
            className="flex min-h-0 w-full flex-1 flex-col"
            style={{ maxHeight: "min(72vh, calc(100dvh - 15rem))" }}
          >
            <div
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl bg-transparent p-1 [scrollbar-gutter:stable]"
              onScroll={handleBudgetScroll}
            >
              <ResponsiveGrid preset="cards">
                {displayedItems.map((item, index) => (
                  <div key={item.id || index} className="min-w-0">
                    <BudgetCard
                      budget={item}
                      onEdit={(b) => onEditBudget(b.id)}
                      onDelete={setDeleteTarget}
                    />
                  </div>
                ))}
              </ResponsiveGrid>
              {hasMoreInList ? (
                <div className="flex justify-center py-3">
                  <span className="text-xs text-muted-foreground">{t("budgets.scrollForMore")}</span>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {loading && items.length > 0 ? (
          <LoadingSpinner size="sm" className="my-4" />
        ) : null}
      </PageContainer>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={t("budgets.deleteTitle")}
        description={t("budgets.deleteDescription")}
        onConfirm={handleDelete}
        destructive
      />
    </>
  );
}
