import { Checkbox } from "@/components/ui/checkbox";
import { DragHandle } from "./TableRowParts";
import { advancedColumnFilterFn } from "./tableFilterFns";

function buildDragColumn() {
  return {
    id: "drag",
    header: () => null,
    cell: ({ row }) => <DragHandle id={row.original.id ?? row.id} />,
    enableSorting: false,
    enableHiding: false,
    size: 40,
  };
}

function buildSelectColumn(selectionCheckboxClassName) {
  return {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          className={selectionCheckboxClassName}
          checked={
            table.getIsAllRowsSelected()
              ? true
              : table.getIsSomeRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(value) => table.toggleAllRowsSelected(!!value)}
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          className={selectionCheckboxClassName}
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  };
}

function withAdvancedFilter(column, enableColumnFilters) {
  const filterType = column?.meta?.filterType;
  if (!enableColumnFilters || !filterType || column.filterFn) return column;
  return { ...column, filterFn: advancedColumnFilterFn };
}

function lockColumnSizes(columnDefs) {
  return columnDefs.map((col) => {
    const w = col.size;
    if (w == null) return col;
    const n = Number(w);
    if (Number.isNaN(n)) return col;
    return { ...col, minSize: n, maxSize: n };
  });
}

export function buildEnhancedColumns({
  columns,
  draggable,
  selectable,
  enableColumnFilters,
  selectionCheckboxClassName,
  lockColumnWidths,
}) {
  const leading = [];
  if (draggable) leading.push(buildDragColumn());
  if (selectable) leading.push(buildSelectColumn(selectionCheckboxClassName));

  const merged = [
    ...leading,
    ...columns.map((column) => withAdvancedFilter(column, enableColumnFilters)),
  ];
  return lockColumnWidths ? lockColumnSizes(merged) : merged;
}
