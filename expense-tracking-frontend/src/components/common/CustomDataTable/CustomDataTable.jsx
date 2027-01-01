import React, { useState, useMemo, useCallback, useEffect } from "react";
import dayjs from "dayjs";
import {
  TextField,
  InputAdornment,
  Tooltip,
  IconButton,
  Skeleton,
} from "@mui/material";
import { AppSelect } from "../../ui";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import FilterPopover from "../../ui/FilterPopover";
import { useTheme } from "../../../hooks/useTheme";
import { applyColumnFilter } from "../../../utils/data/filterLogic";

const CustomDataTable = ({
  data = [],
  columns = [],
  searchPlaceholder = "Search...",
  searchFields = [],
  filterConfig = null,
  rowsPerPage = 5,
  emptyMessage = "No data available",
  noMatchMessage = "No items match your filters",
  loading = false,
  skeletonRows = 3,
  fontSize = {},
  padding = {},
  rowHeight,
  onRowClick,
  accentColor = "#00dac6",
}) => {
  const { colors } = useTheme();

  const [search, setSearch] = useState("");
  const [filterValue, setFilterValue] = useState("all");
  const [sort, setSort] = useState({
    field: columns[0]?.field || "",
    direction: "asc",
  });
  const [page, setPage] = useState(0);

  const detectColumnType = (col) => {
    if (!col) return "text";
    if (col.type) return col.type;
    if (col.sortType) return col.sortType;

    const f = (col.field || "").toLowerCase();
    const l = (col.label || "").toLowerCase();

    if (
      f.includes("amount") ||
      f.includes("price") ||
      f.includes("cost") ||
      f.includes("credit") ||
      f.includes("debit") ||
      f.includes("balance") ||
      f.includes("net") ||
      l.includes("amount")
    ) {
      return "number";
    }
    if (
      f.includes("date") ||
      f.includes("time") ||
      f.includes("created") ||
      f.includes("updated") ||
      l.includes("date")
    ) {
      return "date";
    }
    return "text";
  };

  const [columnFilters, setColumnFilters] = useState({});
  const [activeFilterColumn, setActiveFilterColumn] = useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);

  const handleFilterClick = useCallback((event, column) => {
    event.stopPropagation();
    setFilterAnchorEl(event.currentTarget);
    setActiveFilterColumn(column);
  }, []);

  const handleFilterClose = useCallback(() => {
    setFilterAnchorEl(null);
    setActiveFilterColumn(null);
  }, []);

  const handleFilterApply = useCallback(
    ({ operator, value }) => {
      setColumnFilters((prev) => ({
        ...prev,
        [activeFilterColumn.field]: { operator, value },
      }));
    },
    [activeFilterColumn],
  );

  const handleFilterClear = useCallback(() => {
    setColumnFilters((prev) => {
      const next = { ...prev };
      delete next[activeFilterColumn.field];
      return next;
    });
  }, [activeFilterColumn]);

  const handleSort = useCallback((field) => {
    setSort((prev) => ({
      field,
      direction:
        prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
  }, []);

  const getSortIcon = useCallback(
    (field) => {
      if (sort.field !== field) {
        return <UnfoldMoreIcon sx={{ fontSize: 14, opacity: 0.4 }} />;
      }
      return sort.direction === "asc" ? (
        <ExpandLessIcon sx={{ fontSize: 14, color: accentColor }} />
      ) : (
        <ExpandMoreIcon sx={{ fontSize: 14, color: accentColor }} />
      );
    },
    [sort, accentColor],
  );

  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    let filtered = [...data];

    if (search.trim() && searchFields.length > 0) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter((item) =>
        searchFields.some((field) =>
          String(item[field] || "")
            .toLowerCase()
            .includes(searchLower),
        ),
      );
    }

    if (filterConfig && filterValue !== "all") {
      filtered = filtered.filter(
        (item) => item[filterConfig.field] === filterValue,
      );
    }

    if (Object.keys(columnFilters).length > 0) {
      filtered = filtered.filter((item) => {
        return Object.entries(columnFilters).every(
          ([field, { operator, value }]) => {
            if (value === "" || value === null || value === undefined)
              return true;

            const itemValue = item[field];
            const colDef = columns.find((c) => c.field === field);

            const type = detectColumnType(colDef);

            return applyColumnFilter(itemValue, { operator, value }, type);
          },
        );
      });
    }

    filtered.sort((a, b) => {
      const col = columns.find((c) => c.field === sort.field);
      let aVal = a[sort.field];
      let bVal = b[sort.field];

      if (col?.sortType === "number") {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      } else if (col?.sortType === "date") {
        aVal = new Date(aVal).getTime() || 0;
        bVal = new Date(bVal).getTime() || 0;
      } else {
        aVal = String(aVal || "").toLowerCase();
        bVal = String(bVal || "").toLowerCase();
      }

      if (aVal < bVal) return sort.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sort.direction === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [
    data,
    search,
    searchFields,
    filterConfig,
    filterValue,
    sort,
    columns,
    columnFilters,
  ]);

  const paginatedData = useMemo(() => {
    const start = page * rowsPerPage;
    return processedData.slice(start, start + rowsPerPage);
  }, [processedData, page, rowsPerPage]);

  const totalPages = Math.ceil(processedData.length / rowsPerPage);

  useEffect(() => {
    setPage(0);
  }, [search, filterValue]);

  if (!colors) {
    return null;
  }

  const fontSizePresets = {
    small: {
      header: "0.65rem",
      cell: "0.7rem",
      search: "0.7rem",
      filter: "0.7rem",
      chip: "0.55rem",
      count: "0.65rem",
    },
    medium: {
      header: "0.75rem",
      cell: "0.8rem",
      search: "0.8rem",
      filter: "0.8rem",
      chip: "0.65rem",
      count: "0.75rem",
    },
    large: {
      header: "0.85rem",
      cell: "0.9rem",
      search: "0.9rem",
      filter: "0.9rem",
      chip: "0.75rem",
      count: "0.85rem",
    },
  };
  const resolvedFontSize =
    typeof fontSize === "string"
      ? fontSizePresets[fontSize] || fontSizePresets.medium
      : fontSize;
  const fontSizes = {
    header: resolvedFontSize?.header || "0.75rem",
    cell: resolvedFontSize?.cell || "0.8rem",
    search: resolvedFontSize?.search || "0.8rem",
    filter: resolvedFontSize?.filter || "0.8rem",
    chip: resolvedFontSize?.chip || "0.65rem",
    count: resolvedFontSize?.count || "0.75rem",
  };

  const paddingPresets = {
    compact: { header: "8px 10px", cell: "8px 10px" },
    normal: { header: "10px 12px", cell: "10px 12px" },
    spacious: { header: "12px 16px", cell: "12px 16px" },
  };
  const resolvedPadding =
    typeof padding === "string"
      ? paddingPresets[padding] || paddingPresets.normal
      : padding;
  const cellPadding = {
    header: resolvedPadding?.header || "10px 12px",
    cell: resolvedPadding?.cell || "10px 12px",
  };

  if (loading) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >

        <div className="flex items-center gap-3 mb-3">
          <Skeleton
            variant="rounded"
            width={200}
            height={36}
            sx={{ bgcolor: colors.secondary_bg }}
          />
          <Skeleton
            variant="rounded"
            width={120}
            height={36}
            sx={{ bgcolor: colors.secondary_bg }}
          />
          <Skeleton
            variant="text"
            width={80}
            height={24}
            sx={{ bgcolor: colors.secondary_bg, marginLeft: "auto" }}
          />
        </div>

        <div
          style={{
            flex: 1,
            borderRadius: "6px",
            border: "1px solid var(--color-border-color)",
            overflow: "hidden",
          }}
        >

          <Skeleton
            variant="rectangular"
            width="100%"
            height={40}
            sx={{ bgcolor: colors.secondary_bg }}
          />

          {Array.from({ length: skeletonRows }).map((_, idx) => (
            <Skeleton
              key={idx}
              variant="rectangular"
              width="100%"
              height={rowHeight || 44}
              sx={{
                bgcolor:
                  idx % 2 === 0
                    ? colors.primary_bg
                    : colors.secondary_bg + "40",
                mt: "1px",
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          backgroundColor: "var(--color-secondary-bg)",
          borderRadius: "6px",
          color: "var(--color-secondary-text)",
          fontSize: fontSizes.cell,
        }}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >

      <div className="flex items-center gap-3 mb-3">

        {searchFields.length > 0 && (
          <TextField
            size="small"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon
                    sx={{ fontSize: 18, color: "var(--color-secondary-text)" }}
                  />
                </InputAdornment>
              ),
            }}
            sx={{
              flex: 1,
              maxWidth: "220px",
              "& .MuiOutlinedInput-root": {
                backgroundColor: "var(--color-secondary-bg)",
                fontSize: fontSizes.search,
                height: "36px",
                "& fieldset": { borderColor: "var(--color-border-color)" },
                "&:hover fieldset": { borderColor: accentColor },
                "&.Mui-focused fieldset": { borderColor: accentColor },
              },
              "& .MuiInputBase-input": {
                color: "var(--color-primary-text)",
                padding: "8px 10px",
                "&::placeholder": {
                  color: "var(--color-secondary-text)",
                  opacity: 0.7,
                },
              },
            }}
          />
        )}

        {filterConfig && (
          <div className="flex items-center gap-1">
            <FilterListIcon
              sx={{ fontSize: 16, color: "var(--color-secondary-text)" }}
            />
            <AppSelect
              value={filterValue}
              onValueChange={setFilterValue}
              options={filterConfig.options.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              ariaLabel="Table filter"
              size="small"
              density="compact"
              fullWidth={false}
              displayEmpty={false}
              showSelectedCheck={false}
              sx={{ minWidth: 110 }}
            />
          </div>
        )}

        <span
          style={{
            fontSize: fontSizes.count,
            color: "var(--color-secondary-text)",
            marginLeft: "auto",
          }}
        >
          {processedData.length} of {data.length} item
          {data.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div
        style={{
          flex: 1,
          overflow: "auto",
          borderRadius: "6px",
          border: "1px solid var(--color-border-color)",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
          }}
        >

          <thead>
            <tr style={{ backgroundColor: "var(--color-secondary-bg)" }}>
              {columns.map((col) => (
                <th
                  key={col.field}
                  onClick={() => col.sortable && handleSort(col.field)}
                  style={{
                    width: col.width,
                    padding: cellPadding.header,
                    textAlign: col.align || "left",
                    fontSize: fontSizes.header,
                    fontWeight: "600",
                    color: "var(--color-secondary-text)",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    borderBottom: `1px solid ${colors.border_color}`,
                    cursor: col.sortable ? "pointer" : "default",
                    userSelect: "none",
                    whiteSpace: "nowrap",
                    position: "sticky",
                    top: 0,
                    backgroundColor: "var(--color-secondary-bg)",
                    zIndex: 1,
                  }}
                >
                  <div
                    className="flex items-center gap-1"
                    style={{
                      justifyContent:
                        col.align === "center" ? "center" : "flex-start",
                    }}
                  >
                    <span>{col.label}</span>
                    {col.sortable && getSortIcon(col.field)}
                    <IconButton
                      size="small"
                      onClick={(e) => handleFilterClick(e, col)}
                      sx={{
                        padding: "2px",
                        ml: 0.5,
                        color: columnFilters[col.field]
                          ? accentColor
                          : colors.icon_muted,
                        opacity: columnFilters[col.field] ? 1 : 0.3,
                        "&:hover": { opacity: 1, color: accentColor },
                      }}
                    >
                      <FilterAltIcon fontSize="inherit" sx={{ fontSize: 14 }} />
                    </IconButton>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  onClick={() => onRowClick?.(row)}
                  style={{
                    backgroundColor:
                      idx % 2 === 0
                        ? colors.primary_bg
                        : colors.secondary_bg + "40",
                    transition: "background-color 0.15s ease",
                    cursor: onRowClick ? "pointer" : "default",
                    height: rowHeight,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = colors.secondary_bg;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      idx % 2 === 0
                        ? colors.primary_bg
                        : colors.secondary_bg + "40";
                  }}
                >
                  {columns.map((col) => (
                    <td
                      key={col.field}
                      style={{
                        padding: cellPadding.cell,
                        fontSize: fontSizes.cell,
                        color: col.getColor
                          ? col.getColor(row)
                          : colors.primary_text,
                        fontWeight: col.bold ? "600" : "normal",
                        borderBottom: `1px solid ${colors.border_color}`,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        textAlign: col.align || "left",
                      }}
                    >
                      {col.render ? (
                        col.render(row, colors, fontSizes)
                      ) : col.tooltip ? (
                        <Tooltip
                          title={row[col.field] || ""}
                          arrow
                          placement="top"
                        >
                          <span
                            style={{
                              cursor: row[col.field] ? "default" : "text",
                            }}
                          >
                            {row[col.field] || "-"}
                          </span>
                        </Tooltip>
                      ) : (
                        row[col.field] || "-"
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  style={{
                    padding: "32px",
                    textAlign: "center",
                    color: "var(--color-secondary-text)",
                    fontSize: fontSizes.cell,
                  }}
                >
                  {noMatchMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div
          className="flex items-center justify-between"
          style={{ padding: "10px 0 0 0" }}
        >
          <span
            style={{ fontSize: fontSizes.count, color: "var(--color-secondary-text)" }}
          >
            Page {page + 1} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <IconButton
              size="small"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              sx={{
                width: 28,
                height: 28,
                color: page === 0 ? colors.secondary_text : accentColor,
                "&:hover": { backgroundColor: `${accentColor}20` },
                "&.Mui-disabled": { color: "var(--color-secondary-text)" + "50" },
              }}
            >
              <KeyboardArrowLeftIcon sx={{ fontSize: 20 }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              sx={{
                width: 28,
                height: 28,
                color:
                  page >= totalPages - 1 ? colors.secondary_text : accentColor,
                "&:hover": { backgroundColor: `${accentColor}20` },
                "&.Mui-disabled": { color: "var(--color-secondary-text)" + "50" },
              }}
            >
              <KeyboardArrowRightIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </div>
        </div>
      )}

      <FilterPopover
        open={Boolean(filterAnchorEl)}
        anchorEl={filterAnchorEl}
        column={activeFilterColumn}

        type={detectColumnType(activeFilterColumn)}
        initialOperator={columnFilters[activeFilterColumn?.field]?.operator}
        initialValue={columnFilters[activeFilterColumn?.field]?.value}
        onClose={handleFilterClose}
        onApply={handleFilterApply}
        onClear={handleFilterClear}
      />
    </div>
  );
};

export default CustomDataTable;
