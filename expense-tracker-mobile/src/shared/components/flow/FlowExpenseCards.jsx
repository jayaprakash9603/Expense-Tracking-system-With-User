import { useMemo, useState, useRef, useCallback, useEffect } from "react";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { FlowExpenseCardsSkeleton } from "./skeletons";
import { useDebounce } from "@/shared/hooks/utility/useDebounce";
import { cn } from "@/lib/utils";
import {
  buildMonthGroups,
  extractMonthKey,
  formatDateCompact,
  formatMonthLabel,
  groupExpensesByDate,
  parseDateKey,
  toDateKey,
} from "./cards/flowExpenseCardsDates";
import { expenseMatchesSearchQuery } from "./cards/flowExpenseCardsData";
import { FlowExpenseCardsMobileNav } from "./cards/FlowExpenseCardsMobileNav";
import { FlowExpenseCardsDesktopNav } from "./cards/FlowExpenseCardsDesktopNav";
import { FlowExpenseCardsSheets } from "./cards/FlowExpenseCardsSheets";
import { FlowExpenseCardsList } from "./cards/FlowExpenseCardsList";
import { FlowExpenseCardsEmptyState } from "./cards/FlowExpenseCardsEmptyState";

export function FlowExpenseCards({
  data = [],
  loading,
  onCardClick,
  onEdit,
  onDelete,
  className,
  listContainerClassName,
  searchQuery = "",
  showSearch = false,
}) {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState(null);
  const [sortOrder, setSortOrder] = useState("desc");
  const [activeDateKey, setActiveDateKey] = useState("");
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isMonthSheetOpen, setIsMonthSheetOpen] = useState(false);
  const [isDateSheetOpen, setIsDateSheetOpen] = useState(false);
  const [internalSearchQuery, setInternalSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(internalSearchQuery, 1000);
  const scrollRef = useRef(null);
  const activeDateKeyRef = useRef("");

  const effectiveSearchQuery = showSearch ? debouncedSearchQuery : searchQuery;

  const filteredData = useMemo(() => {
    if (!effectiveSearchQuery.trim()) return data;
    return data.filter((exp) => expenseMatchesSearchQuery(exp, effectiveSearchQuery));
  }, [data, effectiveSearchQuery]);

  const expenseNames = useMemo(() => {
    if (!showSearch) return [];
    const seen = new Set();
    const out = [];
    for (const r of data) {
      const n = (r.name || "").trim();
      if (n && !seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    }
    out.sort((a, b) => a.localeCompare(b));
    return out;
  }, [data, showSearch]);

  const dateGroups = useMemo(
    () => groupExpensesByDate(filteredData, sortOrder),
    [filteredData, sortOrder],
  );

  const dateGroupByKey = useMemo(() => (
    new Map(dateGroups.map((group) => [group.dateKey, group]))
  ), [dateGroups]);

  const orderedDateKeys = useMemo(
    () => dateGroups.map((group) => group.dateKey),
    [dateGroups],
  );

  const availableDateKeySet = useMemo(
    () => new Set(orderedDateKeys),
    [orderedDateKeys],
  );

  const monthGroups = useMemo(() => buildMonthGroups(dateGroups), [dateGroups]);

  useEffect(() => {
    activeDateKeyRef.current = activeDateKey;
  }, [activeDateKey]);

  useEffect(() => {
    if (!dateGroups.length) {
      setActiveDateKey("");
      activeDateKeyRef.current = "";
      return;
    }

    setActiveDateKey((prev) => {
      const resolved = prev && dateGroupByKey.has(prev) ? prev : dateGroups[0].dateKey;
      activeDateKeyRef.current = resolved;
      return resolved;
    });
  }, [dateGroups, dateGroupByKey]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !dateGroups.length) return undefined;

    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const sections = container.querySelectorAll("[data-date-key]");
        const threshold = container.getBoundingClientRect().top + 84;
        let nextDateKey = dateGroups[0].dateKey;

        sections.forEach((section) => {
          const rect = section.getBoundingClientRect();
          const sectionDateKey = section.getAttribute("data-date-key");
          if (rect.top <= threshold && sectionDateKey) {
            nextDateKey = sectionDateKey;
          }
        });

        if (nextDateKey && nextDateKey !== activeDateKeyRef.current) {
          activeDateKeyRef.current = nextDateKey;
          setActiveDateKey(nextDateKey);
        }

        ticking = false;
      });
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [dateGroups]);

  const scrollToDateKey = useCallback((dateKey, behavior = "auto") => {
    const container = scrollRef.current;
    if (!container || !dateKey) return;

    const target = container.querySelector(`[data-date-key="${dateKey}"]`);
    if (!target) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const scrollOffset = targetRect.top - containerRect.top + container.scrollTop;
    const maxScroll = container.scrollHeight - container.clientHeight;
    const targetScroll = Math.max(scrollOffset - 6, 0);

    container.scrollTo({
      top: Math.min(targetScroll, maxScroll),
      behavior,
    });

    activeDateKeyRef.current = dateKey;
    setActiveDateKey(dateKey);
  }, []);

  const currentDateGroup = useMemo(() => {
    if (!dateGroups.length) return null;
    return dateGroupByKey.get(activeDateKey) || dateGroups[0];
  }, [activeDateKey, dateGroupByKey, dateGroups]);

  const activeMonthKey = useMemo(
    () => currentDateGroup ? extractMonthKey(currentDateGroup.dateKey) : "",
    [currentDateGroup],
  );

  const currentMonth = useMemo(() => {
    if (!monthGroups.length) return "";
    const activeMonth = monthGroups.find((month) => month.monthKey === activeMonthKey);
    return activeMonth?.label || monthGroups[0].label;
  }, [activeMonthKey, monthGroups]);
  const currentMonthCompact = useMemo(
    () => formatMonthLabel(activeMonthKey, true) || currentMonth,
    [activeMonthKey, currentMonth],
  );

  const currentDate = currentDateGroup?.displayDate || "";
  const currentDateCompact = useMemo(
    () => formatDateCompact(currentDateGroup?.dateKey || ""),
    [currentDateGroup],
  );

  const activeDateIndex = orderedDateKeys.indexOf(currentDateGroup?.dateKey || "");
  const canGoPrevDate = activeDateIndex > 0;
  const canGoNextDate = activeDateIndex !== -1 && activeDateIndex < orderedDateKeys.length - 1;

  const activeMonthIndex = monthGroups.findIndex((month) => month.monthKey === activeMonthKey);
  const canGoPrevMonth = activeMonthIndex > 0;
  const canGoNextMonth = activeMonthIndex !== -1 && activeMonthIndex < monthGroups.length - 1;

  const selectedDate = useMemo(
    () => parseDateKey(currentDateGroup?.dateKey || ""),
    [currentDateGroup],
  );

  const toggleSort = useCallback(() => {
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    activeDateKeyRef.current = "";
    setActiveDateKey("");
    scrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const navigateDate = useCallback((direction) => {
    if (activeDateIndex === -1) return;
    const nextIndex = direction === "prev" ? activeDateIndex - 1 : activeDateIndex + 1;
    if (nextIndex < 0 || nextIndex >= orderedDateKeys.length) return;
    scrollToDateKey(orderedDateKeys[nextIndex], "auto");
  }, [activeDateIndex, orderedDateKeys, scrollToDateKey]);

  const navigateMonth = useCallback((direction) => {
    if (activeMonthIndex === -1) return;
    const nextIndex = direction === "prev" ? activeMonthIndex - 1 : activeMonthIndex + 1;
    if (nextIndex < 0 || nextIndex >= monthGroups.length) return;
    const targetDateKey = monthGroups[nextIndex]?.dateKeys?.[0];
    if (!targetDateKey) return;
    scrollToDateKey(targetDateKey, "auto");
  }, [activeMonthIndex, monthGroups, scrollToDateKey]);

  const selectMonth = useCallback((monthKey) => {
    const month = monthGroups.find((item) => item.monthKey === monthKey);
    const targetDateKey = month?.dateKeys?.[0];
    if (!targetDateKey) return;
    scrollToDateKey(targetDateKey, "auto");
    setIsMonthPickerOpen(false);
    setIsMonthSheetOpen(false);
  }, [monthGroups, scrollToDateKey]);

  const selectDate = useCallback((selected) => {
    if (!selected) return;
    const dateKey = toDateKey(selected);
    if (!availableDateKeySet.has(dateKey)) return;
    scrollToDateKey(dateKey, "auto");
    setIsDatePickerOpen(false);
    setIsDateSheetOpen(false);
  }, [availableDateKeySet, scrollToDateKey]);

  const navigateMonthFromSheet = useCallback((direction) => {
    navigateMonth(direction);
    setIsMonthSheetOpen(false);
  }, [navigateMonth]);

  const isDateDisabled = useCallback(
    (date) => !availableDateKeySet.has(toDateKey(date)),
    [availableDateKeySet],
  );

  if (loading) {
    return <FlowExpenseCardsSkeleton count={5} className={className} />;
  }

  if (!data.length) {
    return (
      <FlowExpenseCardsEmptyState
        className={className}
        title={t("flows.expensesTable.empty")}
        hint={t("flows.expensesTable.emptyHint")}
      />
    );
  }

  if (!filteredData.length) {
    return (
      <FlowExpenseCardsEmptyState
        className={className}
        title={t("common.noResults")}
        hint={t("flows.expensesTable.filterNoResultsHint")}
      />
    );
  }

  const nav = {
    sort: { order: sortOrder, onToggle: toggleSort },
    search: {
      show: showSearch,
      options: expenseNames,
      value: internalSearchQuery,
      onChange: setInternalSearchQuery,
    },
    months: {
      groups: monthGroups,
      activeKey: activeMonthKey,
      label: currentMonth,
      compactLabel: currentMonthCompact,
      canPrev: canGoPrevMonth,
      canNext: canGoNextMonth,
      onPrev: () => navigateMonth("prev"),
      onNext: () => navigateMonth("next"),
      onSelect: selectMonth,
      pickerOpen: isMonthPickerOpen,
      setPickerOpen: setIsMonthPickerOpen,
      sheetOpen: isMonthSheetOpen,
      setSheetOpen: setIsMonthSheetOpen,
      onSheetPrev: () => navigateMonthFromSheet("prev"),
      onSheetNext: () => navigateMonthFromSheet("next"),
    },
    dates: {
      label: currentDate,
      compactLabel: currentDateCompact,
      canPrev: canGoPrevDate,
      canNext: canGoNextDate,
      onPrev: () => navigateDate("prev"),
      onNext: () => navigateDate("next"),
      onSelect: selectDate,
      selected: selectedDate,
      defaultMonth: selectedDate || parseDateKey(orderedDateKeys[0]) || new Date(),
      isDisabled: isDateDisabled,
      pickerOpen: isDatePickerOpen,
      setPickerOpen: setIsDatePickerOpen,
      sheetOpen: isDateSheetOpen,
      setSheetOpen: setIsDateSheetOpen,
    },
  };

  return (
    <div className={cn("flex flex-col flex-1 min-h-0 gap-1.5 sm:gap-2", className)}>
      <div className="rounded-lg bg-card border px-2 sm:px-2.5 py-1 sm:py-1.5 sticky top-0 z-10 backdrop-blur-sm shrink-0">
        <FlowExpenseCardsMobileNav t={t} nav={nav} />
        <FlowExpenseCardsDesktopNav t={t} nav={nav} />
      </div>

      <FlowExpenseCardsSheets t={t} nav={nav} />

      <FlowExpenseCardsList
        scrollRef={scrollRef}
        dateGroups={dateGroups}
        listContainerClassName={listContainerClassName}
        selectedId={selectedId}
        setSelectedId={setSelectedId}
        onCardClick={onCardClick}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}
