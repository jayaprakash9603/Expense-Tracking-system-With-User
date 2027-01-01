import { flexRender } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { DataTableFilterPopover } from "@/shared/components/data/DataTableFilterPopover";

function getSortIndicator(direction) {
  if (!direction) return <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />;
  if (direction === "asc") return <ArrowUp className="h-3.5 w-3.5 text-primary" />;
  return <ArrowDown className="h-3.5 w-3.5 text-primary" />;
}

function isSimpleHeader(headerDef) {
  return typeof headerDef === "string" || typeof headerDef === "number";
}

function toHeaderLabel(column) {
  const headerDef = column?.columnDef?.header;
  if (typeof headerDef === "string" || typeof headerDef === "number") {
    return String(headerDef);
  }
  return String(column?.id || "");
}

function HeaderSortButton({ column, headerContent }) {
  return (
    <button
      type="button"
      className="inline-flex w-full items-center gap-1 text-left text-xs font-semibold text-muted-foreground hover:text-foreground"
      onClick={column.getToggleSortingHandler()}
    >
      <span className="truncate">{headerContent}</span>
      {getSortIndicator(column.getIsSorted())}
    </button>
  );
}

function resolveHeaderContent(column, headerContent, canSort) {
  if (canSort) return <HeaderSortButton column={column} headerContent={headerContent} />;
  if (isSimpleHeader(column.columnDef.header)) {
    return <div className="truncate text-xs font-semibold text-muted-foreground">{headerContent}</div>;
  }
  return headerContent;
}

export function TableHeaderCell({ header, enableColumnFilters }) {
  if (header.isPlaceholder) return null;

  const { column } = header;
  const headerContent = flexRender(column.columnDef.header, header.getContext());
  const canSort = column.getCanSort() && isSimpleHeader(column.columnDef.header);
  const filterType = column.columnDef.meta?.filterType;
  const canFilter = Boolean(enableColumnFilters && filterType && column.getCanFilter());
  const headerLabel = column.columnDef.meta?.filterLabel || toHeaderLabel(column);
  const content = resolveHeaderContent(column, headerContent, canSort);

  if (!canFilter) return content;

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0 flex-1">{content}</div>
      <DataTableFilterPopover column={column} filterType={filterType} filterLabel={headerLabel} />
    </div>
  );
}
