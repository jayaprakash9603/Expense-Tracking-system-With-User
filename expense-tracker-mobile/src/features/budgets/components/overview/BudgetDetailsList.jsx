import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { Search, TrendingUp, Plus } from "lucide-react";
import { BudgetCard } from "@/features/budgets/components/list/BudgetCard";
import { ConfirmDialog } from "@/shared/components/overlay/ConfirmDialog";
import { deleteBudgetAction } from "@/redux/budgets/budgets.actions";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { AppInput } from "@/shared/components/form/AppInput";
import { AppButton } from "@/shared/components/form/AppButton";
import { LoadingSpinner } from "@/shared/components/feedback/LoadingSpinner";
import { ResponsiveGrid } from "@/shared/components/layout/ResponsiveGrid";
import { BUDGET_SCROLL_CHUNK_SIZE } from "@/features/budgets/config/budgetConfig";
import { countBudgetsByStatus, filterBudgetItems } from "@/features/budgets/utils/budgetDetailsFilters";
import { BudgetDetailsTabs } from "@/features/budgets/components/overview/BudgetDetailsTabs";
import { BudgetDetailsToolbar } from "@/features/budgets/components/overview/BudgetDetailsToolbar";

const SCROLL_THRESHOLD_PX = 96;

export function BudgetDetailsList({ budgetList, onEditBudget, onAddBudget, onAfterDelete }) {
  const { t } = useLanguage();
  const dispatch = useDispatch();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [filterDate, setFilterDate] = useState("");
  const [visibleCount, setVisibleCount] = useState(BUDGET_SCROLL_CHUNK_SIZE);

  const { items, loading, search, setSearch, sort, setSort, toggleSort } = budgetList;

  useEffect(() => {
    setVisibleCount(BUDGET_SCROLL_CHUNK_SIZE);
  }, [items.length, search, sort.field, sort.order, activeTab, filterDate]);

  const { activeItemsCount, expiredItemsCount } = useMemo(() => countBudgetsByStatus(items), [items]);

  const filteredItems = useMemo(
    () => filterBudgetItems(items, { activeTab, filterDate }),
    [items, activeTab, filterDate],
  );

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
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < SCROLL_THRESHOLD_PX;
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
    return <LoadingSpinner size="lg" className="mt-20" />;
  }

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col">
        <BudgetDetailsTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          totalCount={items.length}
          activeCount={activeItemsCount}
          expiredCount={expiredItemsCount}
        />

        <BudgetDetailsToolbar
          search={search}
          onSearchChange={setSearch}
          filterDate={filterDate}
          onFilterDateChange={setFilterDate}
          sort={sort}
          setSort={setSort}
          toggleSort={toggleSort}
        />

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
          <div className="flex min-h-0 w-full flex-1 flex-col">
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

        {loading && items.length > 0 ? <LoadingSpinner size="sm" className="my-4" /> : null}
      </div>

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
