import React, {
  forwardRef,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import PropTypes from "prop-types";
import {
  Box,
  Typography,
  InputAdornment,
  Chip,
  Skeleton,
  Fade,
} from "@mui/material";
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Clear as ClearIcon,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  FirstPage,
  LastPage,
} from "@mui/icons-material";
import AppTextField from "../TextField/AppTextField";
import AppSelect from "../Select/AppSelect";
import AppTable from "./AppTable";
import { useTheme } from "../../../hooks/useTheme";

const AppDataTable = forwardRef(function AppDataTable(
  {

    columns = [],
    data = [],

    searchable = true,
    searchPlaceholder = "Search...",
    searchFields,
    debounceMs = 300,

    filterable = true,
    filterPosition = "top",

    pagination = true,
    rowsPerPage: initialRowsPerPage = 10,
    rowsPerPageOptions = [5, 10, 25, 50],

    onRowClick,
    sortable = true,
    defaultSort,

    title,
    striped = true,
    hoverable = true,
    stickyHeader = true,
    size = "medium",
    maxHeight,
    emptyMessage = "No data available",
    emptySearchMessage = "No results match your search",

    loading = false,
    loadingRows = 5,

    actions,
    actionsLabel = "Actions",
    actionsWidth = "100px",

    sx,
    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(0);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [searchTerm, debounceMs]);

  const searchableFields = useMemo(() => {
    if (searchFields) return searchFields;
    return columns.filter((c) => c.searchable !== false).map((c) => c.field);
  }, [searchFields, columns]);

  const filterableColumns = useMemo(
    () => columns.filter((c) => c.filterable),
    [columns],
  );

  const filterOptions = useMemo(() => {
    const options = {};
    filterableColumns.forEach((col) => {
      const values = new Set();
      data.forEach((row) => {
        const val = row[col.field];
        if (val !== null && val !== undefined && val !== "") {
          values.add(val);
        }
      });
      options[col.field] = Array.from(values).sort();
    });
    return options;
  }, [filterableColumns, data]);

  const filteredData = useMemo(() => {
    let result = [...data];

    if (debouncedSearch && searchableFields.length > 0) {
      const lowerSearch = debouncedSearch.toLowerCase();
      result = result.filter((row) =>
        searchableFields.some((field) => {
          const val = row[field];
          return val && String(val).toLowerCase().includes(lowerSearch);
        }),
      );
    }

    Object.entries(activeFilters).forEach(([field, value]) => {
      if (value) {
        result = result.filter((row) => row[field] === value);
      }
    });

    return result;
  }, [data, debouncedSearch, searchableFields, activeFilters]);

  const paginatedData = useMemo(() => {
    if (!pagination) return filteredData;
    const start = currentPage * rowsPerPage;
    return filteredData.slice(start, start + rowsPerPage);
  }, [filteredData, pagination, currentPage, rowsPerPage]);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);

  const tableColumns = useMemo(() => {
    if (!actions) return columns;
    return [
      ...columns,
      {
        field: "_actions",
        label: actionsLabel,
        width: actionsWidth,
        align: "center",
        sortable: false,
        render: (row) => actions(row),
      },
    ];
  }, [columns, actions, actionsLabel, actionsWidth]);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const handleFilterChange = useCallback((field, value) => {
    setActiveFilters((prev) => ({
      ...prev,
      [field]: value || null,
    }));
    setCurrentPage(0);
  }, []);

  const clearFilter = useCallback((field) => {
    setActiveFilters((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setCurrentPage(0);
  }, []);

  const clearAllFilters = useCallback(() => {
    setActiveFilters({});
    setSearchTerm("");
    setCurrentPage(0);
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setCurrentPage(newPage);
  }, []);

  const handleRowsPerPageChange = useCallback((e) => {
    setRowsPerPage(Number(e.target.value));
    setCurrentPage(0);
  }, []);

  const activeFilterCount =
    Object.values(activeFilters).filter(Boolean).length +
    (debouncedSearch ? 1 : 0);

  if (loading) {
    return (
      <Box
        ref={ref}
        sx={{
          backgroundColor: "var(--color-primary-bg)",
          borderRadius: 2,
          ...sx,
        }}
      >
        {(title || searchable) && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            {title && <Skeleton width={150} height={32} />}
            {searchable && <Skeleton width={250} height={40} />}
          </Box>
        )}
        <AppTable
          columns={tableColumns}
          data={[]}
          loading={true}
          loadingRows={loadingRows}
          size={size}
        />
      </Box>
    );
  }

  return (
    <Box
      ref={ref}
      sx={{
        backgroundColor: "var(--color-primary-bg)",
        borderRadius: 2,
        ...sx,
      }}
      {...rest}
    >

      {(title ||
        searchable ||
        (filterable && filterableColumns.length > 0)) && (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            mb: 2,
          }}
        >

          {title && (
            <Typography
              variant="h6"
              sx={{
                color: "var(--color-primary-text)",
                fontWeight: 600,
              }}
            >
              {title}
            </Typography>
          )}

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1.5,
              flex: 1,
              justifyContent: "flex-end",
            }}
          >

            {filterable &&
              filterPosition === "inline" &&
              filterableColumns.map((col) => (
                <AppSelect
                  key={col.field}
                  size="small"
                  fullWidth={false}
                  ariaLabel={col.label}
                  placeholder={col.label}
                  value={activeFilters[col.field] || ""}
                  onChange={(e) =>
                    handleFilterChange(col.field, e.target.value)
                  }
                  sx={{ minWidth: 120, fontSize: "0.8rem" }}
                  options={[
                    { value: "", label: col.label },
                    ...(filterOptions[col.field]?.map((value) => ({
                      value,
                      label: col.formatFilter ? col.formatFilter(value) : value,
                    })) || []),
                  ]}
                />
              ))}

            {searchable && (
              <AppTextField
                size="small"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon
                        sx={{ color: "var(--color-secondary-text)", fontSize: 20 }}
                      />
                    </InputAdornment>
                  ),
                  endAdornment: searchTerm && (
                    <InputAdornment position="end">
                      <ClearIcon
                        sx={{
                          color: "var(--color-secondary-text)",
                          fontSize: 18,
                          cursor: "pointer",
                          "&:hover": { color: "var(--color-primary-text)" },
                        }}
                        onClick={() => setSearchTerm("")}
                      />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: 250 }}
              />
            )}
          </Box>
        </Box>
      )}

      {filterable &&
        filterPosition === "top" &&
        filterableColumns.length > 0 && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              mb: 2,
            }}
          >
            <FilterListIcon
              sx={{ color: "var(--color-secondary-text)", fontSize: 20 }}
            />
            {filterableColumns.map((col) => (
              <AppSelect
                key={col.field}
                size="compact"
                density="compact"
                fullWidth={false}
                ariaLabel={col.label}
                placeholder={col.label}
                value={activeFilters[col.field] || ""}
                onChange={(e) =>
                  handleFilterChange(col.field, e.target.value)
                }
                sx={{ minWidth: 100 }}
                options={[
                  { value: "", label: col.label },
                  ...(filterOptions[col.field]?.map((value) => ({
                    value,
                    label: col.formatFilter ? col.formatFilter(value) : value,
                  })) || []),
                ]}
              />
            ))}

            {activeFilterCount > 0 && (
              <Chip
                label={`Clear all (${activeFilterCount})`}
                size="small"
                onClick={clearAllFilters}
                sx={{
                  backgroundColor: "var(--color-secondary-bg)",
                  color: "var(--color-secondary-text)",
                  fontSize: "0.7rem",
                  height: 24,
                  "&:hover": {
                    backgroundColor: colors.danger || "#ef4444",
                    color: "#fff",
                  },
                }}
              />
            )}
          </Box>
        )}

      {Object.entries(activeFilters).some(([, v]) => v) && (
        <Fade in>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.75,
              mb: 2,
            }}
          >
            {Object.entries(activeFilters).map(([field, value]) => {
              if (!value) return null;
              const col = columns.find((c) => c.field === field);
              return (
                <Chip
                  key={field}
                  label={`${col?.label}: ${col?.formatFilter ? col.formatFilter(value) : value}`}
                  size="small"
                  onDelete={() => clearFilter(field)}
                  sx={{
                    backgroundColor: colors.primary_accent,
                    color: "#fff",
                    fontSize: "0.7rem",
                    height: 24,
                    "& .MuiChip-deleteIcon": {
                      color: "rgba(255,255,255,0.7)",
                      "&:hover": { color: "#fff" },
                    },
                  }}
                />
              );
            })}
          </Box>
        </Fade>
      )}

      <AppTable
        columns={tableColumns}
        data={paginatedData}
        onRowClick={onRowClick}
        sortable={sortable}
        defaultSort={defaultSort}
        striped={striped}
        hoverable={hoverable}
        stickyHeader={stickyHeader}
        size={size}
        maxHeight={maxHeight}
        emptyMessage={
          debouncedSearch || activeFilterCount > 0
            ? emptySearchMessage
            : emptyMessage
        }
        loading={false}
      />

      {pagination && filteredData.length > 0 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mt: 2,
            flexWrap: "wrap",
            gap: 1,
          }}
        >

          <Typography
            sx={{
              fontSize: "0.8rem",
              color: "var(--color-secondary-text)",
            }}
          >
            Showing {currentPage * rowsPerPage + 1} -{" "}
            {Math.min((currentPage + 1) * rowsPerPage, filteredData.length)} of{" "}
            {filteredData.length}
            {filteredData.length !== data.length &&
              ` (filtered from ${data.length})`}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

            <Typography
              sx={{ fontSize: "0.8rem", color: "var(--color-secondary-text)" }}
            >
              Rows:
            </Typography>
            <AppSelect
              size="compact"
              density="compact"
              fullWidth={false}
              ariaLabel="Rows per page"
              value={rowsPerPage}
              onChange={handleRowsPerPageChange}
              sx={{ minWidth: 50 }}
              options={rowsPerPageOptions.map((opt) => ({
                value: opt,
                label: String(opt),
              }))}
            />

            <Box sx={{ display: "flex", alignItems: "center" }}>
              <IconBtn
                disabled={currentPage === 0}
                onClick={() => handlePageChange(0)}
                colors={colors}
              >
                <FirstPage sx={{ fontSize: 18 }} />
              </IconBtn>
              <IconBtn
                disabled={currentPage === 0}
                onClick={() => handlePageChange(currentPage - 1)}
                colors={colors}
              >
                <KeyboardArrowLeft sx={{ fontSize: 18 }} />
              </IconBtn>

              <Typography
                sx={{
                  fontSize: "0.8rem",
                  color: "var(--color-primary-text)",
                  mx: 1,
                  minWidth: 60,
                  textAlign: "center",
                }}
              >
                {currentPage + 1} / {totalPages}
              </Typography>

              <IconBtn
                disabled={currentPage >= totalPages - 1}
                onClick={() => handlePageChange(currentPage + 1)}
                colors={colors}
              >
                <KeyboardArrowRight sx={{ fontSize: 18 }} />
              </IconBtn>
              <IconBtn
                disabled={currentPage >= totalPages - 1}
                onClick={() => handlePageChange(totalPages - 1)}
                colors={colors}
              >
                <LastPage sx={{ fontSize: 18 }} />
              </IconBtn>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
});

function IconBtn({ children, disabled, onClick, colors }) {
  return (
    <Box
      component="button"
      onClick={onClick}
      disabled={disabled}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 28,
        height: 28,
        border: "none",
        borderRadius: 1,
        backgroundColor: "transparent",
        color: disabled ? colors.secondary_text : colors.primary_text,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        transition: "background-color 0.15s ease",
        "&:hover:not(:disabled)": {
          backgroundColor: "var(--color-secondary-bg)",
        },
      }}
    >
      {children}
    </Box>
  );
}

AppDataTable.propTypes = {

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

      searchable: PropTypes.bool,

      filterable: PropTypes.bool,

      formatFilter: PropTypes.func,
    }),
  ).isRequired,

  data: PropTypes.array.isRequired,

  searchable: PropTypes.bool,

  searchPlaceholder: PropTypes.string,

  searchFields: PropTypes.arrayOf(PropTypes.string),

  debounceMs: PropTypes.number,

  filterable: PropTypes.bool,

  filterPosition: PropTypes.oneOf(["top", "inline"]),

  pagination: PropTypes.bool,

  rowsPerPage: PropTypes.number,

  rowsPerPageOptions: PropTypes.arrayOf(PropTypes.number),

  onRowClick: PropTypes.func,

  sortable: PropTypes.bool,

  defaultSort: PropTypes.shape({
    field: PropTypes.string,
    direction: PropTypes.oneOf(["asc", "desc"]),
  }),

  title: PropTypes.string,

  striped: PropTypes.bool,

  hoverable: PropTypes.bool,

  stickyHeader: PropTypes.bool,

  size: PropTypes.oneOf(["small", "medium", "large"]),

  maxHeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),

  emptyMessage: PropTypes.string,

  emptySearchMessage: PropTypes.string,

  loading: PropTypes.bool,

  loadingRows: PropTypes.number,

  actions: PropTypes.func,

  actionsLabel: PropTypes.string,

  actionsWidth: PropTypes.string,

  sx: PropTypes.object,
};

export default AppDataTable;
