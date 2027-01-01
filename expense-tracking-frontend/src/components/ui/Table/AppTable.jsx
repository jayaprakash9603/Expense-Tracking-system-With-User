import React, { forwardRef, useState, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Typography, Tooltip, Skeleton } from "@mui/material";
import {
  UnfoldMore as UnfoldMoreIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";
import { useTheme } from "../../../hooks/useTheme";

const AppTable = forwardRef(function AppTable(
  {

    columns = [],
    data = [],

    onRowClick,
    sortable = false,
    defaultSort,

    striped = true,
    hoverable = true,
    stickyHeader = true,
    size = "medium",
    maxHeight,
    emptyMessage = "No data available",

    loading = false,
    loadingRows = 5,

    sx,
    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const [sort, setSort] = useState(
    defaultSort || { field: null, direction: "asc" },
  );

  const sizeConfig = {
    small: {
      headerPadding: "8px 10px",
      cellPadding: "6px 10px",
      headerFontSize: "0.7rem",
      cellFontSize: "0.75rem",
      rowHeight: 36,
    },
    medium: {
      headerPadding: "10px 12px",
      cellPadding: "10px 12px",
      headerFontSize: "0.75rem",
      cellFontSize: "0.85rem",
      rowHeight: 44,
    },
    large: {
      headerPadding: "12px 16px",
      cellPadding: "12px 16px",
      headerFontSize: "0.8rem",
      cellFontSize: "0.9rem",
      rowHeight: 52,
    },
  };

  const config = sizeConfig[size] || sizeConfig.medium;

  const handleSort = useCallback(
    (field) => {
      if (!sortable) return;
      setSort((prev) => ({
        field,
        direction:
          prev.field === field && prev.direction === "asc" ? "desc" : "asc",
      }));
    },
    [sortable],
  );

  const sortedData = useMemo(() => {
    if (!sort.field || !sortable) return data;

    const col = columns.find((c) => c.field === sort.field);
    return [...data].sort((a, b) => {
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
  }, [data, sort, sortable, columns]);

  const getSortIcon = (field) => {
    if (!sortable) return null;
    if (sort.field !== field) {
      return (
        <UnfoldMoreIcon
          sx={{ fontSize: 14, opacity: 0.4, color: "var(--color-secondary-text)" }}
        />
      );
    }
    return sort.direction === "asc" ? (
      <ExpandLessIcon sx={{ fontSize: 14, color: "var(--color-primary-accent)" }} />
    ) : (
      <ExpandMoreIcon sx={{ fontSize: 14, color: "var(--color-primary-accent)" }} />
    );
  };

  if (loading) {
    return (
      <Box
        sx={{
          borderRadius: 2,
          border: "1px solid var(--color-border-color)",
          overflow: "hidden",
          ...sx,
        }}
      >

        <Skeleton
          variant="rectangular"
          width="100%"
          height={config.rowHeight}
          sx={{ bgcolor: colors.secondary_bg }}
        />

        {Array.from({ length: loadingRows }).map((_, idx) => (
          <Skeleton
            key={idx}
            variant="rectangular"
            width="100%"
            height={config.rowHeight}
            sx={{
              bgcolor:
                idx % 2 === 0 ? colors.primary_bg : `${colors.secondary_bg}40`,
              mt: "1px",
            }}
          />
        ))}
      </Box>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 4,
          backgroundColor: "var(--color-secondary-bg)",
          borderRadius: 2,
          color: "var(--color-secondary-text)",
          fontSize: config.cellFontSize,
          ...sx,
        }}
      >
        {emptyMessage}
      </Box>
    );
  }

  return (
    <Box
      ref={ref}
      sx={{
        borderRadius: 2,
        border: "1px solid var(--color-border-color)",
        overflow: "auto",
        maxHeight: maxHeight,
        ...sx,
      }}
      {...rest}
    >
      <Box
        component="table"
        sx={{
          width: "100%",
          borderCollapse: "collapse",
          tableLayout: "fixed",
        }}
      >

        <Box component="thead">
          <Box component="tr" sx={{ backgroundColor: "var(--color-secondary-bg)" }}>
            {columns.map((col) => (
              <Box
                key={col.field}
                component="th"
                onClick={() =>
                  (sortable || col.sortable) && handleSort(col.field)
                }
                sx={{
                  width: col.width,
                  padding: config.headerPadding,
                  textAlign: col.align || "left",
                  fontSize: config.headerFontSize,
                  fontWeight: 600,
                  color: "var(--color-secondary-text)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  borderBottom: `1px solid ${colors.border_color}`,
                  cursor: sortable || col.sortable ? "pointer" : "default",
                  userSelect: "none",
                  whiteSpace: "nowrap",
                  position: stickyHeader ? "sticky" : "static",
                  top: 0,
                  backgroundColor: "var(--color-secondary-bg)",
                  zIndex: 1,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    justifyContent:
                      col.align === "center"
                        ? "center"
                        : col.align === "right"
                          ? "flex-end"
                          : "flex-start",
                  }}
                >
                  <span>{col.label}</span>
                  {(sortable || col.sortable) && getSortIcon(col.field)}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        <Box component="tbody">
          {sortedData.map((row, rowIdx) => (
            <Box
              key={row.id || rowIdx}
              component="tr"
              onClick={() => onRowClick?.(row)}
              sx={{
                backgroundColor:
                  striped && rowIdx % 2 !== 0
                    ? `${colors.secondary_bg}40`
                    : colors.primary_bg,
                cursor: onRowClick ? "pointer" : "default",
                transition: "background-color 0.15s ease",
                height: config.rowHeight,
                "&:hover": hoverable
                  ? {
                      backgroundColor: "var(--color-secondary-bg)",
                    }
                  : {},
              }}
            >
              {columns.map((col) => (
                <Box
                  key={col.field}
                  component="td"
                  sx={{
                    padding: config.cellPadding,
                    fontSize: config.cellFontSize,
                    color: col.getColor
                      ? col.getColor(row)
                      : colors.primary_text,
                    fontWeight: col.bold ? 600 : "normal",
                    borderBottom: `1px solid ${colors.border_color}`,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    textAlign: col.align || "left",
                  }}
                >
                  {col.render ? (
                    col.render(row, colors)
                  ) : col.tooltip ? (
                    <Tooltip title={row[col.field] || ""} arrow placement="top">
                      <span>{row[col.field] ?? "-"}</span>
                    </Tooltip>
                  ) : (
                    (row[col.field] ?? "-")
                  )}
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
});

AppTable.propTypes = {

  columns: PropTypes.arrayOf(
    PropTypes.shape({

      field: PropTypes.string.isRequired,

      label: PropTypes.string.isRequired,

      width: PropTypes.string,

      align: PropTypes.oneOf(["left", "center", "right"]),

      sortable: PropTypes.bool,

      sortType: PropTypes.oneOf(["string", "number", "date"]),

      bold: PropTypes.bool,

      tooltip: PropTypes.bool,

      render: PropTypes.func,

      getColor: PropTypes.func,
    }),
  ).isRequired,

  data: PropTypes.array.isRequired,

  onRowClick: PropTypes.func,

  sortable: PropTypes.bool,

  defaultSort: PropTypes.shape({
    field: PropTypes.string,
    direction: PropTypes.oneOf(["asc", "desc"]),
  }),

  striped: PropTypes.bool,

  hoverable: PropTypes.bool,

  stickyHeader: PropTypes.bool,

  size: PropTypes.oneOf(["small", "medium", "large"]),

  maxHeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),

  emptyMessage: PropTypes.string,

  loading: PropTypes.bool,

  loadingRows: PropTypes.number,

  sx: PropTypes.object,
};

export default AppTable;
