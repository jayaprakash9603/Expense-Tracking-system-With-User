import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../../../hooks/useTranslation";
import { useTheme } from "../../../hooks/useTheme";
import { useStandardExpenseColumns } from "../../../features/expenses/hooks/useStandardExpenseColumns";
import GroupedDataTable from "../GroupedDataTable/GroupedDataTable";
import { FilterPopover } from "../../ui";

export const ExpenseListTable = ({
  rows = [],
  loading = false,
  error = null,
  showNet = false,
  showCredit = false,
  enableSelection = false,
  selectedRows = [],
  onSelectionChange,
  columns: propColumns,
  ...props
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const navigate = useNavigate();

  const standardColumns = useStandardExpenseColumns(t, navigate, {
    includeNet: showNet,
    includeCredit: showCredit,
  });
  const effectiveColumns = propColumns || standardColumns;

  const [sort, setSort] = useState({ key: "default", direction: "desc" });
  const [columnFilters, setColumnFilters] = useState({});
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [filterColumn, setFilterColumn] = useState(null);

  const effectiveColumnFilters = props.columnFilters || columnFilters;

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {

      return Object.entries(effectiveColumnFilters).every(([key, filter]) => {
        if (!filter || (!filter.value && filter.value !== 0)) return true;

        const colDef = effectiveColumns.find((c) => c.key === key);
        let cellValue;

        if (colDef) {
          if (colDef.value) cellValue = colDef.value(row);
          else cellValue = row[key];
        } else {
          cellValue = row[key];
        }

        const stringVal = String(cellValue || "").toLowerCase();
        const filterVal = String(filter.value).toLowerCase();
        const operator = filter.operator || "contains";

        switch (operator) {
          case "contains":
            return stringVal.includes(filterVal);
          case "equals":
            return stringVal === filterVal;
          case "startsWith":
            return stringVal.startsWith(filterVal);
          case "endsWith":
            return stringVal.endsWith(filterVal);
          default:
            return true;
        }
      });
    });
  }, [rows, columnFilters, effectiveColumns]);

  const handleFilterClick = (e, column) => {
    setFilterAnchorEl(e.currentTarget);
    setFilterColumn(column);
  };

  const handleFilterClose = () => {
    setFilterAnchorEl(null);
    setFilterColumn(null);
  };

  const handleFilterApply = (filterData) => {
    if (filterColumn) {
      setColumnFilters((prev) => ({
        ...prev,
        [filterColumn.key]: filterData,
      }));
    }
  };

  const handleFilterClear = () => {
    if (filterColumn) {
      setColumnFilters((prev) => {
        const next = { ...prev };
        delete next[filterColumn.key];
        return next;
      });
    }
  };

  const selectedRowsMap = useMemo(() => {
    if (!enableSelection) return {};

    if (Array.isArray(selectedRows)) {
      return selectedRows.reduce((acc, id) => {
        acc[id] = true;
        return acc;
      }, {});
    }

    return selectedRows;
  }, [selectedRows, enableSelection]);

  const handleRowSelect = (row, isSelected) => {
    if (!onSelectionChange) return;
    const rowId = row.id;

    if (Array.isArray(selectedRows)) {
      if (isSelected) {
        if (!selectedRows.includes(rowId)) {
          onSelectionChange([...selectedRows, rowId]);
        }
      } else {
        onSelectionChange(selectedRows.filter((id) => id !== rowId));
      }
    } else {

      props.onRowSelect?.(row, isSelected);
    }
  };

  const handleSelectAll = (currentRows, isSelected) => {

    if (!onSelectionChange) return;

    if (Array.isArray(selectedRows)) {
      if (isSelected) {
        const newIds = currentRows.map((r) => r.id);
        const uniqueIds = Array.from(new Set([...selectedRows, ...newIds]));
        onSelectionChange(uniqueIds);
      } else {
        const idsToUnselect = currentRows.map((r) => r.id);
        const remaining = selectedRows.filter(
          (id) => !idsToUnselect.includes(id),
        );
        onSelectionChange(remaining);
      }
    } else {
      props.onSelectAll?.(currentRows, isSelected);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="loader w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 p-4">Error: {error}</div>;
  }

  return (
    <div
      style={{
        "--pm-text-primary": colors.primary_text,
        "--pm-text-secondary": colors.secondary_text,
        "--pm-text-tertiary": colors.placeholder_text,
        "--pm-bg-primary": colors.primary_bg,
        "--pm-bg-secondary": colors.secondary_bg,
        "--pm-bg-tertiary": colors.tertiary_bg,
        "--pm-border-color": colors.border_color,
        "--pm-accent-color": colors.primary_accent,
        "--pm-scrollbar-thumb": colors.secondary_text,
        "--pm-scrollbar-track": colors.secondary_bg,
      }}
    >
      <GroupedDataTable
        rows={filteredRows}
        columns={effectiveColumns}
        activeTab="all"

        sort={sort}
        onSortChange={setSort}

        columnFilters={effectiveColumnFilters}
        onFilterClick={handleFilterClick}

        enableSelection={enableSelection}
        selectedRows={selectedRowsMap}
        onRowSelect={handleRowSelect}
        onSelectAll={handleSelectAll}
        resolveRowKey={(row) => row.id}
        {...props}
      />
      <FilterPopover
        open={Boolean(filterAnchorEl)}
        anchorEl={filterAnchorEl}
        column={filterColumn}
        type={filterColumn?.filterType || "text"}
        initialOperator={
          filterColumn && effectiveColumnFilters[filterColumn.key]
            ? effectiveColumnFilters[filterColumn.key].operator
            : undefined
        }
        initialValue={
          filterColumn && effectiveColumnFilters[filterColumn.key]
            ? effectiveColumnFilters[filterColumn.key].value
            : undefined
        }
        onClose={handleFilterClose}
        onApply={handleFilterApply}
        onClear={handleFilterClear}
      />
    </div>
  );
};

export default ExpenseListTable;
