import React, { useState, useMemo, useId, useEffect, useCallback, useRef } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  useReactTable,
} from "@tanstack/react-table";
import { Columns3, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { NoDataPlaceholder } from "@/shared/components/feedback/NoDataPlaceholder";
import { SearchToolbar } from "@/shared/components/search/SearchToolbar";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useIsDesktop } from "@/shared/hooks/theme/useMediaQuery";
import { DataTablePagination } from "@/shared/components/data/DataTablePagination";
import { cn } from "@/lib/utils";
import { pxToRem } from "@/shared/constants/expenseFormLayout";
import { DraggableRow, TableSkeleton } from "./table/TableRowParts";
import { TableHeaderCell } from "./table/TableHeaderCell";
import { buildEnhancedColumns } from "./table/tableColumns";
import {
  computeSizedBodyViewportHeightPx,
  DEFAULT_SCROLL_BODY_MAX_ROWS,
  DEFAULT_SCROLL_BODY_ROW_HEIGHT_PX,
  DEFAULT_SCROLL_TABLE_HEADER_HEIGHT_PX,
  LAST_PAGE_PADDED_ROW_TOTAL,
} from "./table/tableSizing";

export function EnhancedDataTable({
  columns,
  data: initialData,
  loading = false,
  draggable = false,
  searchable = false,
  hideSearchToolbar = false,
  searchQuery: controlledSearchQuery,
  onSearchQueryChange,
  searchPlaceholder,
  selectable = false,
  enableColumnFilters = false,
  showColumnVisibility = false,
  showPagination = true,
  defaultPageSize = 10,

  pageSize: controlledPageSize,

  paginationClassName,
  pageSizeOptions = [10, 20, 30, 50],
  onRowClick,
  onDataReorder,
  emptyMessage,
  emptySubMessage,
  emptyPlaceholderSize = "sm",
  onRetry,
  toolbar,
  className,
  getRowId,
  rowSelectionState,
  onRowSelectionStateChange,
  selectionCheckboxClassName,
  tableClassName,
  tableContainerClassName,
  tableSectionClassName,
  scrollBodyMaxRows = DEFAULT_SCROLL_BODY_MAX_ROWS,
  scrollBodyRowHeightPx = DEFAULT_SCROLL_BODY_ROW_HEIGHT_PX,
  scrollTableHeaderHeightPx = DEFAULT_SCROLL_TABLE_HEADER_HEIGHT_PX,
  scrollBodyHeightExtraPx = 0,
  scrollBodyAlwaysSized = false,
  filterRowGlobalFn,
  flexColumnSizing = false,
  lockColumnWidths: lockColumnWidthsProp,
}) {
  const { t } = useLanguage();
  const isDesktop = useIsDesktop();
  const [data, setData] = useState(initialData);
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [internalRowSelection, setInternalRowSelection] = useState({});
  const [uncontrolledGlobalFilter, setUncontrolledGlobalFilter] = useState("");
  const isSearchControlled = controlledSearchQuery !== undefined;
  const globalFilter = isSearchControlled ? controlledSearchQuery : uncontrolledGlobalFilter;
  const setGlobalFilter = useCallback(
    (updater) => {
      if (isSearchControlled) {
        const prev = controlledSearchQuery;
        const next = typeof updater === "function" ? updater(prev) : updater;
        onSearchQueryChange?.(next);
        return;
      }
      setUncontrolledGlobalFilter((prev) =>
        typeof updater === "function" ? updater(prev) : updater,
      );
    },
    [isSearchControlled, controlledSearchQuery, onSearchQueryChange],
  );
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: defaultPageSize });
  const sortableId = useId();
  const resolvedRowSelection = rowSelectionState ?? internalRowSelection;

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const handleRowSelectionChange = useCallback(
    (updater) => {
      if (rowSelectionState == null) {
        setInternalRowSelection((currentSelection) => {
          const nextSelection =
            typeof updater === "function"
              ? updater(currentSelection)
              : updater;
          onRowSelectionStateChange?.(nextSelection);
          return nextSelection;
        });
        return;
      }
      const nextSelection =
        typeof updater === "function"
          ? updater(rowSelectionState)
          : updater;
      onRowSelectionStateChange?.(nextSelection);
    },
    [rowSelectionState, onRowSelectionStateChange],
  );

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  const lockColumnWidths =
    lockColumnWidthsProp ?? (scrollBodyMaxRows != null && isDesktop);

  const enhancedColumns = useMemo(
    () => buildEnhancedColumns({
      columns,
      draggable,
      selectable,
      enableColumnFilters,
      selectionCheckboxClassName,
      lockColumnWidths,
    }),
    [
      columns,
      draggable,
      selectable,
      enableColumnFilters,
      selectionCheckboxClassName,
      lockColumnWidths,
    ],
  );

  const table = useReactTable({
    data,
    columns: enhancedColumns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection: resolvedRowSelection,
      globalFilter,
      pagination,
    },
    getRowId: getRowId || ((row, index) => String(row.id ?? row._id ?? index)),
    enableRowSelection: selectable,
    onRowSelectionChange: handleRowSelectionChange,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: showPagination ? getPaginationRowModel() : undefined,
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    ...(filterRowGlobalFn ? { globalFilterFn: filterRowGlobalFn } : {}),
  });

  const tableRef = useRef(null);
  tableRef.current = table;

  useEffect(() => {
    if (controlledPageSize == null) return;
    setPagination((prev) => {
      if (prev.pageSize === controlledPageSize) return prev;

      const rowTotal = tableRef.current?.getFilteredRowModel().rows.length ?? 0;
      const lastPageIndex = Math.max(0, Math.ceil(rowTotal / controlledPageSize) - 1);
      return {
        pageIndex: Math.min(prev.pageIndex, lastPageIndex),
        pageSize: controlledPageSize,
      };
    });
  }, [controlledPageSize]);

  const dataIds = useMemo(
    () => data.map((d) => d.id ?? d._id ?? ""),
    [data],
  );

  function handleDragEnd(event) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setData((prev) => {
        const oldIndex = prev.findIndex((d) => (d.id ?? d._id) === active.id);
        const newIndex = prev.findIndex((d) => (d.id ?? d._id) === over.id);
        const reordered = arrayMove(prev, oldIndex, newIndex);
        onDataReorder?.(reordered);
        return reordered;
      });
    }
  }

  const visibleColumns = table
    .getAllColumns()
    .filter((col) => typeof col.accessorFn !== "undefined" && col.getCanHide());
  const selectedCount = table.getFilteredSelectedRowModel().rows.length;
  const filteredTotal = table.getFilteredRowModel().rows.length;
  const selectedRowsText = selectable
    ? t("common.tableRowsSelected", { selected: selectedCount, total: filteredTotal })
    : "";
  const pageSummaryText = t("common.tablePageStatus", {
    current: table.getState().pagination.pageIndex + 1,
    total: Math.max(1, table.getPageCount()),
  });
  const rowsPerPageLabel = t("common.rowsPerPage") || "Rows per page";

  const shouldApplyBodyScrollCap =
    isDesktop &&
    scrollBodyMaxRows != null &&
    (scrollBodyAlwaysSized || (loading ? scrollBodyMaxRows : table.getRowModel().rows.length) > scrollBodyMaxRows);

  const sizedBodyViewportHeightPx =
    shouldApplyBodyScrollCap && scrollBodyMaxRows != null
      ? computeSizedBodyViewportHeightPx(
          scrollBodyMaxRows,
          scrollBodyRowHeightPx,
          scrollBodyHeightExtraPx,
        )
      : null;

  const tableScrollMaxHeightPx =
    shouldApplyBodyScrollCap && sizedBodyViewportHeightPx != null
      ? scrollTableHeaderHeightPx + sizedBodyViewportHeightPx
      : null;

  const tableContainerStyle =
    tableScrollMaxHeightPx == null
      ? undefined
      : { maxHeight: pxToRem(tableScrollMaxHeightPx) };

  const emptyTableBodyMinHeightPx =
    !loading && table.getRowModel().rows.length === 0 && sizedBodyViewportHeightPx != null
      ? sizedBodyViewportHeightPx
      : null;

  const useFixedBodyRowMetrics =
    lockColumnWidths ||
    (isDesktop && Boolean(scrollBodyAlwaysSized) && scrollBodyMaxRows != null);
  const fixedDataRowStyle = useFixedBodyRowMetrics
    ? {
        height: pxToRem(scrollBodyRowHeightPx),
        maxHeight: pxToRem(scrollBodyRowHeightPx),
      }
    : null;
  const fixedDataRowClassName = useFixedBodyRowMetrics
    ? "overflow-hidden [&>td]:overflow-hidden [&>td]:align-middle [&>td]:py-1.5"
    : undefined;

  const paginationState = table.getState().pagination;
  const currentPageRows = loading ? [] : table.getRowModel().rows;
  const pageRowCount = currentPageRows.length;
  const pageSize = paginationState.pageSize;
  const pageRemainder = pageSize - pageRowCount;
  const isLastPage = !table.getCanNextPage();
  let padRowCount = 0;
  if (
    showPagination &&
    !loading &&
    !draggable &&
    isLastPage &&
    pageRowCount > 0 &&
    pageRemainder > 0
  ) {
    const maxBlanksToReachTarget = Math.max(
      0,
      LAST_PAGE_PADDED_ROW_TOTAL - pageRowCount,
    );
    padRowCount = Math.min(pageRemainder, maxBlanksToReachTarget);
  }
  const pagePadTemplateCells =
    padRowCount > 0 ? currentPageRows[0]?.getVisibleCells() ?? [] : [];

  const tableTotalWidth = table.getTotalSize();

  const resolveColumnWidthStyle = (sizePx) => {
    if (!flexColumnSizing || !tableTotalWidth) {
      return { width: pxToRem(sizePx) };
    }
    return { width: `${(sizePx / tableTotalWidth) * 100}%` };
  };

  const tableContent = (
    <Table
      className={cn(tableClassName, lockColumnWidths && "table-fixed")}
      containerClassName={cn(
        "theme-scrollbar",
        shouldApplyBodyScrollCap && "overscroll-contain",
        tableContainerClassName,
      )}
      containerStyle={tableContainerStyle}
    >
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                style={resolveColumnWidthStyle(header.getSize())}
                className="sticky top-0 z-20 min-w-0 border-b border-border bg-muted h-9 py-1"
              >
                <TableHeaderCell header={header} enableColumnFilters={enableColumnFilters} />
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {loading ? (
          <TableSkeleton
            colCount={enhancedColumns.length}
            rows={scrollBodyMaxRows ?? DEFAULT_SCROLL_BODY_MAX_ROWS}
            rowHeightPx={useFixedBodyRowMetrics ? scrollBodyRowHeightPx : null}
          />
        ) : table.getRowModel().rows.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={enhancedColumns.length}
              className={cn(emptyTableBodyMinHeightPx == null && "h-48")}
              style={
                emptyTableBodyMinHeightPx != null
                  ? {
                      height: pxToRem(emptyTableBodyMinHeightPx),
                      minHeight: pxToRem(emptyTableBodyMinHeightPx),
                    }
                  : undefined
              }
            >
              <NoDataPlaceholder
                message={emptyMessage || t("common.noData") || "No data"}
                subMessage={emptySubMessage}
                onRetry={onRetry}
                size={emptyTableBodyMinHeightPx != null ? "xs" : emptyPlaceholderSize}
                fullWidth
                className={
                  emptyTableBodyMinHeightPx != null
                    ? "h-full min-h-0 justify-center border-border bg-background"
                    : undefined
                }
              />
            </TableCell>
          </TableRow>
        ) : draggable ? (
          <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
            {table.getRowModel().rows.map((row) => (
              <DraggableRow
                key={row.id}
                row={row}
                fixedRowStyle={fixedDataRowStyle ?? undefined}
                fixedRowClassName={fixedDataRowClassName}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    onClick={() => cell.column.id !== "drag" && cell.column.id !== "select" && onRowClick?.(row.original)}
                    className={cn("py-1.5", onRowClick && cell.column.id !== "drag" && cell.column.id !== "select" && "cursor-pointer")}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </DraggableRow>
            ))}
          </SortableContext>
        ) : (
          <>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className={cn(onRowClick && "cursor-pointer", fixedDataRowClassName)}
                style={fixedDataRowStyle ?? undefined}
                onClick={() => onRowClick?.(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn("py-1.5", flexColumnSizing && "min-w-0")}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {padRowCount > 0 && pagePadTemplateCells.length > 0
              ? Array.from({ length: padRowCount }).map((_, padIndex) => (
                  <TableRow
                    key={`page-pad-${padIndex}`}
                    className={cn(
                      "pointer-events-none border-border/40 bg-muted/10",
                      fixedDataRowClassName,
                    )}
                    style={fixedDataRowStyle ?? undefined}
                    aria-hidden="true"
                  >
                    {pagePadTemplateCells.map((cell) => (
                      <TableCell
                        key={`${cell.column.id}-pad-${padIndex}`}
                        className="py-1.5"
                        style={resolveColumnWidthStyle(cell.column.getSize())}
                      >
                        {"\u00a0"}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : null}
          </>
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {((searchable && !hideSearchToolbar) || showColumnVisibility || toolbar) && (
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {searchable && !hideSearchToolbar && (
              <SearchToolbar
                value={globalFilter}
                onChange={(val) => setGlobalFilter(val)}
                placeholder={searchPlaceholder}
                className="flex-1 min-w-[12.5rem] max-w-sm"
              />
            )}
          </div>
          <div className="flex items-center gap-2">
            {toolbar}
            {showColumnVisibility && visibleColumns.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Columns3 className="mr-2 h-4 w-4" />
                    <span className="hidden lg:inline">{t("common.columns") || "Columns"}</span>
                    <ChevronDown className="ml-1 h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {visibleColumns.map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(!!value)}
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      )}

      <div className={cn("min-w-0 overflow-x-auto overflow-y-hidden rounded-lg border", tableSectionClassName)}>
        {draggable ? (
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
            id={sortableId}
          >
            {tableContent}
          </DndContext>
        ) : (
          tableContent
        )}
      </div>

      {showPagination ? (
        <div className={paginationClassName}>
          <DataTablePagination
            table={table}
            selectable={selectable}
            selectedRowsText={selectedRowsText}
            pageSummaryText={pageSummaryText}
            rowsPerPageLabel={rowsPerPageLabel}
            pageSizeOptions={pageSizeOptions}
          />
        </div>
      ) : null}
    </div>
  );
}

export default EnhancedDataTable;
