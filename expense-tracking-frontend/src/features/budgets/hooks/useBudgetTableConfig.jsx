import { useState, useMemo } from "react";
import dayjs from "dayjs";
import { applyColumnFilter } from "../../../utils/data/filterLogic";

export const useBudgetTableConfig = (data = [], t) => {

  const [sort, setSort] = useState({ key: "name", direction: "asc" });
  const [search, setSearch] = useState("");
  const [columnFilters, setColumnFilters] = useState({});

  const columns = useMemo(
    () => [
      {
        key: "name",
        label: t ? t("name") : "Name",
        filterable: true,
        filterType: "text",
        sortable: true,
        width: "20%",
      },
      {
        key: "description",
        label: t ? t("description") : "Description",
        filterable: true,
        filterType: "text",
        sortable: true,
        width: "25%",
      },
      {
        key: "startDate",
        label: t ? t("start_date") : "Start Date",
        filterable: true,
        filterType: "date",
        sortable: true,
        render: (value) => (value ? dayjs(value).format("DD MMM YYYY") : "-"),
        width: "15%",
      },
      {
        key: "endDate",
        label: t ? t("end_date") : "End Date",
        filterable: true,
        filterType: "date",
        sortable: true,
        render: (value) => (value ? dayjs(value).format("DD MMM YYYY") : "-"),
        width: "15%",
      },
      {
        key: "remainingAmount",
        label: t ? t("remaining") || "Remaining" : "Remaining",
        filterable: true,
        filterType: "number",
        sortable: true,
        render: (value, row) => {
          if (value !== undefined && value !== null) return `${value}`;
          const val = (row.amount || 0) - (row.spentAmount || 0);
          return `${val}`;
        },
        width: "15%",
      },
      {
        key: "amount",
        label: t ? t("total") : "Total",
        filterable: true,
        filterType: "number",
        sortable: true,
        render: (value) => `${value ?? 0}`,
        width: "10%",
      },
    ],
    [t],
  );

  const filteredRows = useMemo(() => {
    if (!data) return [];
    let rows = [...data];

    if (search) {
      const lowerSearch = search.toLowerCase();
      rows = rows.filter(
        (row) =>
          (row.name?.toLowerCase() || "").includes(lowerSearch) ||
          (row.description?.toLowerCase() || "").includes(lowerSearch) ||
          String(row.amount || "").includes(lowerSearch),
      );
    }

    Object.keys(columnFilters).forEach((key) => {
      const filter = columnFilters[key];
      if (!filter) return;

      rows = rows.filter((row) => {
        let cellValue = row[key];

        if (key === "remainingAmount") {
          cellValue = (row.amount || 0) - (row.spentAmount || 0);
        }

        const column = columns.find((c) => c.key === key);
        const filterType = column?.filterType || "text";

        return applyColumnFilter(cellValue, filter, filterType);
      });
    });

    return rows;
  }, [data, search, columnFilters]);

  return {
    columns,
    filteredRows,
    sort,
    setSort,
    search,
    setSearch,
    columnFilters,
    setColumnFilters,
  };
};
