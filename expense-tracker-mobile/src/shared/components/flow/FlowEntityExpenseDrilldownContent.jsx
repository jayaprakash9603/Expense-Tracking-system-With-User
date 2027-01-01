import React, { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LayoutGrid, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteExpenseAction } from "@/redux/expenses/expenses.actions";
import { ExpenseDeleteDialog } from "@/features/expenses/components/dialogs/ExpenseDeleteDialog";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useUserSettings } from "@/shared/hooks/settings/useUserSettings";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { FlowExpenseNameSearch } from "@/shared/components/form/FlowExpenseNameSearch";
import { FlowExpenseCards } from "./FlowExpenseCards";
import { EnhancedDataTable } from "@/shared/components/data/EnhancedDataTable";
import { normalizeFlowExpenseRecords } from "@/shared/utils/flow/normalizeFlowExpenseRecords";
import { matchFlowExpenseSearchQuery } from "@/shared/utils/flow/matchFlowExpenseSearchQuery";
import { buildFlowEntityExpenseTableColumns } from "./flowEntityExpenseTableColumns";
import { FLOW_INLINE_DRILLDOWN_FILL_CLASS } from "@/config/chart/chartConfig";
import { cn } from "@/lib/utils";

const SHEET_LIST_SCROLL =
  "flex flex-col min-h-0 gap-2 sm:gap-3 max-h-[min(58vh,520px)] sm:max-h-[min(62vh,560px)] overflow-y-auto overflow-x-hidden overscroll-contain theme-scrollbar pr-1 pb-1";
// pb-16 keeps the last card clear of the floating + button when scrolled to the end.
const INLINE_LIST_SCROLL =
  "flex flex-1 min-h-0 flex-col gap-2 sm:gap-3 overflow-y-auto overflow-x-hidden overscroll-contain theme-scrollbar pr-1 pb-16";
const TABLE_PAGE_SIZE = 5;
const DRILLDOWN_TABLE_VIEWPORT_EXTRA_PX = 8;
// Inline table fills the available height, so its rows-per-page is fitted to the
// measured height: rows = floor((areaHeight - chrome) / rowHeight), clamped to 5..10.
// chrome = table header + gap + pagination footer (measured ~27 + 12 + 40px);
// rowHeight = one body row (measured ~29px). Leftover space is filled by the
// table's blank placeholder rows, so nothing is left empty below the table.
const INLINE_TABLE_ROW_PX = 30;
const INLINE_TABLE_CHROME_PX = 84;
const INLINE_TABLE_MIN_ROWS = 5;
const INLINE_TABLE_MAX_ROWS = 10;
const INLINE_TABLE_BASE_OPTIONS = [5, 10, 20, 50];
// Right clearance so the pagination footer does not sit under the floating + button.
const INLINE_TABLE_FOOTER_CLASS = "pr-16";

function computeInlineTablePageSize(areaHeightPx) {
  if (!areaHeightPx) return INLINE_TABLE_MIN_ROWS;
  const rows = Math.floor((areaHeightPx - INLINE_TABLE_CHROME_PX) / INLINE_TABLE_ROW_PX);
  return Math.min(INLINE_TABLE_MAX_ROWS, Math.max(INLINE_TABLE_MIN_ROWS, rows));
}

function FlowDrilldownViewModeToggle({
  viewMode,
  onViewCards,
  onViewTable,
  viewCardsLabel,
  viewTableLabel,
}) {
  return (
    <div className="flex shrink-0 gap-1 rounded-lg border border-primary/25 bg-muted/30 p-0.5">
      <Button
        type="button"
        variant={viewMode === "cards" ? "secondary" : "ghost"}
        size="icon"
        className="h-8 w-8 text-primary hover:bg-primary/10 hover:text-primary [&_svg]:text-primary"
        aria-pressed={viewMode === "cards"}
        aria-label={viewCardsLabel}
        onClick={onViewCards}
      >
        <LayoutGrid className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant={viewMode === "table" ? "secondary" : "ghost"}
        size="icon"
        className="h-8 w-8 text-primary hover:bg-primary/10 hover:text-primary [&_svg]:text-primary"
        aria-pressed={viewMode === "table"}
        aria-label={viewTableLabel}
        onClick={onViewTable}
      >
        <Table2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

function FlowEntityDrilldownToolbar({
  layout,
  onCancel,
  backLabel,
  title,
  summaryLine,
  searchQuery,
  onSearchChange,
  expenseNames,
  viewMode,
  onViewCards,
  onViewTable,
  viewCardsLabel,
  viewTableLabel,
  searchPlaceholder,
  noSearchMatchesText,
}) {
  const isSheet = layout === "sheet";

  return (
    <div className="flex shrink-0 flex-col gap-2">
      {isSheet ? (
        <>
          <div className="w-full space-y-1 px-2 pr-12 text-center sm:px-4 sm:pr-14">
            <h2 className="text-base font-semibold leading-tight text-foreground">{title}</h2>
            <p className="text-xs text-muted-foreground">{summaryLine}</p>
          </div>
          <div className="flex w-full min-w-0 items-center gap-2">
            <div className="min-w-0 flex-1">
              <FlowExpenseNameSearch
                options={expenseNames}
                value={searchQuery}
                onChange={onSearchChange}
                placeholder={searchPlaceholder}
                noDataText={noSearchMatchesText}
                maxWidth="100%"
                inputHeight="36px"
                className="w-full min-w-0 max-w-none px-2 text-xs font-normal"
              />
            </div>
            <FlowDrilldownViewModeToggle
              viewMode={viewMode}
              onViewCards={onViewCards}
              onViewTable={onViewTable}
              viewCardsLabel={viewCardsLabel}
              viewTableLabel={viewTableLabel}
            />
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-2">
            {onCancel ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-9 w-9 shrink-0 border-primary/40 text-primary hover:bg-primary/10 hover:text-primary [&_svg]:text-primary"
                aria-label={backLabel}
                onClick={onCancel}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : null}
            <div className="min-w-0 space-y-1">
              <h2 className="text-base font-semibold leading-tight text-foreground">{title}</h2>
              <p className="text-xs text-muted-foreground">{summaryLine}</p>
            </div>
          </div>
          <div className="flex w-full shrink-0 items-center justify-end gap-2 lg:w-auto">
            <FlowExpenseNameSearch
              options={expenseNames}
              value={searchQuery}
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
              noDataText={noSearchMatchesText}
              maxWidth="220px"
              inputHeight="36px"
              className="w-full max-w-[12.5rem] px-2 text-xs font-normal sm:max-w-[13.75rem] lg:w-48"
            />
            <FlowDrilldownViewModeToggle
              viewMode={viewMode}
              onViewCards={onViewCards}
              onViewTable={onViewTable}
              viewCardsLabel={viewCardsLabel}
              viewTableLabel={viewTableLabel}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function FlowEntityExpenseDrilldownContent({
  entityName,
  expenses,
  entityVariant = "category",
  onExpenseNavigate,
  onExpenseDeleted,
  onCancel,
  layout = "sheet",
}) {
  const { t } = useLanguage();
  const { settings } = useUserSettings();
  const { format: formatMoney } = useMoneyFormatter();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState("cards");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const isInline = layout === "inline";
  const tableAreaRef = useRef(null);
  const [tableAreaHeight, setTableAreaHeight] = useState(0);

  // Measure the inline table area so the rows-per-page fits the visible height.
  useEffect(() => {
    const el = tableAreaRef.current;
    if (!isInline || !el) return undefined;
    const update = () => setTableAreaHeight(el.clientHeight);
    update();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isInline]);

  const inlineTablePageSize = useMemo(
    () => computeInlineTablePageSize(tableAreaHeight),
    [tableAreaHeight],
  );
  const inlineTablePageSizeOptions = useMemo(
    () => [...new Set([...INLINE_TABLE_BASE_OPTIONS, inlineTablePageSize])].sort((a, b) => a - b),
    [inlineTablePageSize],
  );

  useEffect(() => {
    setViewMode("cards");
  }, [entityName, expenses]);

  useEffect(() => {
    setSearchQuery("");
  }, [entityName]);

  const rows = useMemo(() => normalizeFlowExpenseRecords(expenses), [expenses]);

  const expenseNames = useMemo(() => {
    const seen = new Set();
    const out = [];
    for (const r of rows) {
      const n = (r.name || "").trim();
      if (n && !seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    }
    out.sort((a, b) => a.localeCompare(b));
    return out;
  }, [rows]);

  const totals = useMemo(() => {
    const count = rows.length;
    const sum = rows.reduce((acc, r) => acc + Math.abs(Number(r.amount) || 0), 0);
    return { count, sum };
  }, [rows]);

  const tableColumns = useMemo(
    () =>
      buildFlowEntityExpenseTableColumns({
        t,
        variant: entityVariant,
        formatMoney,
        dateFormat: settings.dateFormat,
      }),
    [t, entityVariant, formatMoney, settings.dateFormat],
  );

  const handleCardClick = useCallback(
    (expense) => {
      const id = expense?.id;
      if (id != null) onExpenseNavigate?.(id);
    },
    [onExpenseNavigate],
  );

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
    onExpenseDeleted?.();
  }, [deleteTarget, dispatch, onExpenseDeleted]);

  const filterRowGlobalFn = useCallback((row, _columnId, filterValue) => {
    return matchFlowExpenseSearchQuery(row.original, String(filterValue ?? ""));
  }, []);

  const title = t("flows.expensesTable.entityTitle", { name: entityName || "—" });
  const listScrollClass = isInline ? INLINE_LIST_SCROLL : SHEET_LIST_SCROLL;
  const sheetTableMaxH = "min-h-0 lg:max-h-[min(52vh,480px)]";

  const summaryLine = t("flows.expensesTable.summary", {
    count: totals.count,
    total: formatMoney(totals.sum),
  });

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col gap-3",
        !isInline && "min-h-0 flex-1",
        isInline &&
          cn(
            "overflow-hidden rounded-lg border bg-card p-3 md:p-4",
            FLOW_INLINE_DRILLDOWN_FILL_CLASS,
          ),
      )}
    >
      <FlowEntityDrilldownToolbar
        layout={layout}
        onCancel={onCancel}
        backLabel={t("flows.expensesTable.backToList")}
        title={title}
        summaryLine={summaryLine}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        expenseNames={expenseNames}
        viewMode={viewMode}
        onViewCards={() => setViewMode("cards")}
        onViewTable={() => setViewMode("table")}
        viewCardsLabel={t("flows.expensesTable.viewCards")}
        viewTableLabel={t("flows.expensesTable.viewTable")}
        searchPlaceholder={t("common.search")}
        noSearchMatchesText={t("flows.expensesTable.nameSearchNoMatches")}
      />

      <div
        ref={tableAreaRef}
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-auto overflow-y-visible lg:overflow-y-hidden"
      >
        {viewMode === "cards" ? (
          <FlowExpenseCards
            data={rows}
            loading={false}
            searchQuery={searchQuery}
            listContainerClassName={listScrollClass}
            className="min-h-0 flex flex-1 flex-col"
            onCardClick={handleCardClick}
            onEdit={handleEdit}
            onDelete={setDeleteTarget}
          />
        ) : (
          // Inline: no fixed row cap. Columns are percentages of the full width, so
          // every column stays visible and the body scrolls inside the flexible area.
          <EnhancedDataTable
            className="flex min-h-0 flex-1 flex-col gap-3"
            columns={tableColumns}
            data={rows}
            searchable
            hideSearchToolbar
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            filterRowGlobalFn={filterRowGlobalFn}
            showPagination
            defaultPageSize={isInline ? inlineTablePageSize : TABLE_PAGE_SIZE}
            pageSize={isInline ? inlineTablePageSize : undefined}
            pageSizeOptions={isInline ? inlineTablePageSizeOptions : [5, 10, 20]}
            paginationClassName={isInline ? INLINE_TABLE_FOOTER_CLASS : undefined}
            scrollBodyMaxRows={isInline ? null : TABLE_PAGE_SIZE}
            scrollBodyAlwaysSized={!isInline}
            scrollBodyHeightExtraPx={isInline ? 0 : DRILLDOWN_TABLE_VIEWPORT_EXTRA_PX}
            lockColumnWidths={isInline ? false : undefined}
            flexColumnSizing={isInline}
            tableClassName={isInline ? "table-fixed" : undefined}
            emptyMessage={t("flows.expensesTable.empty")}
            emptySubMessage={t("flows.expensesTable.emptyHint")}
            emptyPlaceholderSize={isInline ? "fill" : "sm"}
            tableSectionClassName={isInline ? "flex min-h-0 flex-1 flex-col" : undefined}
            tableContainerClassName={isInline ? "min-h-0 flex-1" : sheetTableMaxH}
            onRowClick={
              onExpenseNavigate ? (original) => onExpenseNavigate(original?.id) : undefined
            }
          />
        )}
      </div>

      <ExpenseDeleteDialog
        open={!!deleteTarget}
        expense={deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </div>
  );
}
