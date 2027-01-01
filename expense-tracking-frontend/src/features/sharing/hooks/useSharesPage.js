import { useState, useMemo, useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  filterSharesBySearch,
  filterSharesByStatus,
  calculateShareStats,
} from "../../../utils/domain/sharesUtils";

const DEFAULT_PAGE_SIZE = 12;
const VIEW_MODE_STORAGE_KEY = "shares_view_mode";
const TAB_STORAGE_PREFIX = "shares_tab_";

const useSharesPage = ({
  data = [],
  loading = false,
  error = null,
  tabs = [],
  pageKey = "default",
  pageSize = DEFAULT_PAGE_SIZE,
  fetchAction = null,
}) => {
  const dispatch = useDispatch();

  const [viewMode, setViewMode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(VIEW_MODE_STORAGE_KEY) || "grid";
    }
    return "grid";
  });

  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem(`${TAB_STORAGE_PREFIX}${pageKey}`) ||
        (tabs[0]?.value ?? "all")
      );
    }
    return tabs[0]?.value ?? "all";
  });

  const [searchQuery, setSearchQuery] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [sortConfig, setSortConfig] = useState({
    field: "createdAt",
    direction: "desc",
  });

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
    }
  }, [viewMode]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(`${TAB_STORAGE_PREFIX}${pageKey}`, activeTab);
    }
  }, [activeTab, pageKey]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab]);

  useEffect(() => {
    if (fetchAction) {
      dispatch(fetchAction());
    }
  }, [dispatch, fetchAction, refreshKey]);

  const tabFilteredData = useMemo(() => {
    if (!activeTab || activeTab === "all") {
      return data;
    }

    const tabConfig = tabs.find((t) => t.value === activeTab);
    if (!tabConfig) return data;

    if (tabConfig.filterFn) {
      return data.filter(tabConfig.filterFn);
    }

    if (tabConfig.status) {
      return filterSharesByStatus(data, tabConfig.status);
    }

    return data;
  }, [data, activeTab, tabs]);

  const searchFilteredData = useMemo(() => {
    if (!searchQuery.trim()) {
      return tabFilteredData;
    }

    return filterSharesBySearch(tabFilteredData, searchQuery);
  }, [tabFilteredData, searchQuery]);

  const sortedData = useMemo(() => {
    if (!sortConfig.field) {
      return searchFilteredData;
    }

    return [...searchFilteredData].sort((a, b) => {
      const aValue = a[sortConfig.field];
      const bValue = b[sortConfig.field];

      if (aValue === bValue) return 0;
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      const comparison = aValue < bValue ? -1 : 1;
      return sortConfig.direction === "desc" ? -comparison : comparison;
    });
  }, [searchFilteredData, sortConfig]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const totalPages = useMemo(() => {
    return Math.ceil(sortedData.length / pageSize);
  }, [sortedData.length, pageSize]);

  const stats = useMemo(() => {
    return calculateShareStats(data);
  }, [data]);

  const tabCounts = useMemo(() => {
    const counts = { all: data.length };

    tabs.forEach((tab) => {
      if (tab.value === "all") return;

      if (tab.filterFn) {
        counts[tab.value] = data.filter(tab.filterFn).length;
      } else if (tab.status) {
        counts[tab.value] = filterSharesByStatus(data, tab.status).length;
      }
    });

    return counts;
  }, [data, tabs]);

  const handleTabChange = useCallback((event, newValue) => {
    setActiveTab(newValue);
  }, []);

  const handleSearchChange = useCallback((event) => {
    setSearchQuery(event.target.value);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  const handleViewModeToggle = useCallback(() => {
    setViewMode((prev) => (prev === "grid" ? "list" : "grid"));
  }, []);

  const handlePageChange = useCallback((event, page) => {
    setCurrentPage(page);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSort = useCallback((field) => {
    setSortConfig((prev) => ({
      field,
      direction:
        prev.field === field && prev.direction === "desc" ? "asc" : "desc",
    }));
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return {

    viewMode,
    activeTab,
    searchQuery,
    currentPage,
    totalPages,
    sortConfig,
    loading,
    error,

    data: paginatedData,
    filteredData: sortedData,
    allData: data,
    stats,
    tabCounts,
    isEmpty: data.length === 0,
    isFiltered: searchQuery.trim() !== "" || activeTab !== "all",
    noResults: sortedData.length === 0 && data.length > 0,

    handleTabChange,
    handleSearchChange,
    handleClearSearch,
    handleViewModeToggle,
    handlePageChange,
    handleSort,
    handleRefresh,
    setActiveTab,
    setSearchQuery,
    setViewMode,
  };
};

export default useSharesPage;
