import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  useDeferredValue,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateProfileAction } from "../../../Redux/Auth/auth.action";
import { api } from "../../../config/api";
import {
  searchQuickActions,
  getRouteForResult,
  SEARCH_TYPES,
  SECTION_ORDER,
  SEARCH_MODES,
} from "./quickActions.config";
import {
  FEATURE_KEYS,
  isFeatureEnabledInState,
} from "../../../config/featureCatalog";
import { sortByRelevance, memoize, createDebouncer } from "./searchUtils";
import UserSettingsHelper from "../../../utils/settings/UserSettingsHelper";
import { formatDate } from "../../../utils/formatting/dateFormatter";
import { FAQ_CATEGORIES } from "../../../features/help-support/pages/HelpCenter";

const DEBOUNCE_DELAY = 150;

const MIN_QUERY_LENGTH = 2;

const keepPreviousWhenLocalEmpty = (previousResults, localResults) => {
  const merged = {};
  Object.keys(localResults).forEach((section) => {
    const localSection = localResults[section] || [];
    merged[section] =
      localSection.length > 0 ? localSection : previousResults[section] || [];
  });
  return merged;
};

const MAX_RESULTS_PER_SECTION = 20;

const PAGE_SIZE = 20;

const mergeSectionItems = (existingItems, incomingItems) => {
  const seenKeys = new Set(
    existingItems.map((item) => `${item.type}-${item.id}`),
  );
  const uniqueIncoming = incomingItems.filter(
    (item) => !seenKeys.has(`${item.type}-${item.id}`),
  );
  return [...existingItems, ...uniqueIncoming];
};

const mergeSearchResults = (previousResults, nextResults) => {
  const merged = {};
  Object.keys(nextResults).forEach((section) => {
    merged[section] = mergeSectionItems(
      previousResults[section] || [],
      nextResults[section] || [],
    );
  });
  return merged;
};

const hasMoreSections = (responseData) =>
  Object.values(responseData).some(
    (value) => Array.isArray(value) && value.length >= PAGE_SIZE,
  );

const SEARCH_API_ENDPOINT = "/api/search";

const getExpenseName = (expense) =>
  expense?.name ||
  expense?.expenseName ||
  expense?.expense?.name ||
  expense?.expense?.expenseName ||
  "";

const normalizeCollection = (value) => {
  if (Array.isArray(value)) {
    return value;
  }
  if (Array.isArray(value?.content)) {
    return value.content;
  }
  if (Array.isArray(value?.data)) {
    return value.data;
  }
  if (!value || typeof value !== "object") {
    return [];
  }
  const objectValues = Object.values(value);
  if (!objectValues.length) {
    return [];
  }
  if (objectValues.every(Array.isArray)) {
    return objectValues.flat();
  }
  return objectValues.filter((item) => item && typeof item === "object");
};

const createMemoizedSearchQuickActions = () => {
  const cache = new Map();
  const maxSize = 50;

  return (query, mode, featureFlagsState) => {
    const cacheKey = `${query || ""}:${mode || "USER"}:${featureFlagsState?.loaded || false}`;

    if (cache.has(cacheKey)) {
      return cache.get(cacheKey);
    }

    const result = searchQuickActions(query, mode, featureFlagsState);

    if (cache.size >= maxSize) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }

    cache.set(cacheKey, result);
    return result;
  };
};

const memoizedSearchQuickActions = createMemoizedSearchQuickActions();

export const useUniversalSearch = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [apiLoading, setApiLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [quickActionResults, setQuickActionResults] = useState([]);
  const [apiResults, setApiResults] = useState({
    expenses: [],
    budgets: [],
    categories: [],
    bills: [],
    paymentMethods: [],
    friends: [],
    groups: [],
    users: [],
    help: [],
  });

  const debounceTimerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const lastQueryRef = useRef("");
  const nextOffsetRef = useRef(0);
  const requestIdRef = useRef(0);
  const isLoadingMoreRef = useRef(false);
  const debouncerRef = useRef(createDebouncer(DEBOUNCE_DELAY));

  const expenses = useSelector((state) =>
    normalizeCollection(state.expenses?.expenses),
  );
  const budgets = useSelector((state) =>
    normalizeCollection(state.budgets?.budgets),
  );
  const categories = useSelector((state) =>
    normalizeCollection(state.categories?.categories),
  );
  const bills = useSelector((state) => normalizeCollection(state.bill?.bills));
  const paymentMethods = useSelector(
    (state) => normalizeCollection(state.paymentMethod?.paymentMethods),
  );
  const friends = useSelector((state) =>
    normalizeCollection(state.friends?.friends),
  );

  const userCurrency = useSelector(
    (state) => state.userSettings?.settings?.currency || "INR",
  );

  const dateFormat = useSelector(
    (state) => state.userSettings?.settings?.dateFormat || "DD/MM/YYYY",
  );

  const currentMode = useSelector(
    (state) => state.auth?.currentMode || SEARCH_MODES.USER,
  );
  const featureFlags = useSelector((state) => state.featureFlags);
  const searchEnabled = isFeatureEnabledInState(
    featureFlags,
    FEATURE_KEYS.SEARCH,
  );

  const formatAmount = useCallback(
    (amount) => {
      if (amount === null || amount === undefined) return "";
      return UserSettingsHelper.formatCurrency(amount, userCurrency);
    },
    [userCurrency],
  );

  const formatDateForSearch = useCallback(
    (date) => {
      if (!date) return "";
      return formatDate(date, dateFormat);
    },
    [dateFormat],
  );

  const openSearch = useCallback(() => {
    setIsOpen(true);
    setQuery("");
    setSelectedIndex(0);
    setError(null);

    setQuickActionResults(memoizedSearchQuickActions("", currentMode, featureFlags));
  }, [currentMode, featureFlags]);

  const resetPagination = useCallback(() => {
    requestIdRef.current += 1;
    nextOffsetRef.current = 0;
    isLoadingMoreRef.current = false;
    setHasMore(false);
    setLoadingMore(false);
  }, []);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    setQuery("");
    setSelectedIndex(0);
    setApiLoading(false);
    setError(null);
    setQuickActionResults([]);
    setApiResults({
      expenses: [],
      budgets: [],
      categories: [],
      bills: [],
      paymentMethods: [],
      friends: [],
      groups: [],
      users: [],
      help: [],
    });

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    debouncerRef.current.cancel();
    resetPagination();
  }, [resetPagination]);

  const performLocalSearch = useCallback(
    (searchQuery) => {
      const emptyResults = {
        expenses: [],
        budgets: [],
        categories: [],
        bills: [],
        paymentMethods: [],
        friends: [],
        groups: [],
        users: [],
        help: [],
      };

      if (!searchQuery || searchQuery.length < 2) {
        return emptyResults;
      }

      if (currentMode === SEARCH_MODES.ADMIN) {
        return emptyResults;
      }

      const queryLower = searchQuery.toLowerCase();

      const matchedExpenses = (expenses || [])
        .filter((exp) => {
          const name = getExpenseName(exp);
          const description =
            exp?.description || exp?.expense?.description || "";
          const categoryName = exp?.categoryName || exp?.category?.name || "";
          const comments = exp?.comments || exp?.expense?.comments || "";
          return (
            name.toLowerCase().includes(queryLower) ||
            description.toLowerCase().includes(queryLower) ||
            categoryName.toLowerCase().includes(queryLower) ||
            comments.toLowerCase().includes(queryLower)
          );
        })
        .slice(0, MAX_RESULTS_PER_SECTION)
        .map((exp) => {
          const expName = getExpenseName(exp) || "Expense";
          const amount = exp?.amount || exp?.expense?.amount || 0;
          const categoryName =
            exp?.categoryName || exp?.category?.name || "Uncategorized";
          const comments = exp?.comments || exp?.expense?.comments || "";
          const expDate = exp?.date || exp?.expense?.date;

          const subtitle = comments || categoryName;
          return {
            id: exp.id,
            type: SEARCH_TYPES.EXPENSE,
            title: expName,
            subtitle: subtitle,
            metadata: {
              amount: amount,
              date: expDate,
              categoryName: categoryName,
              comments: comments,
            },
            route: getRouteForResult(SEARCH_TYPES.EXPENSE, exp.id),
          };
        });

      const matchedBudgets = (budgets || [])
        .filter((budget) => {
          const name = budget?.name || "";
          const categoryName = budget?.categoryName || "";
          return (
            name.toLowerCase().includes(queryLower) ||
            categoryName.toLowerCase().includes(queryLower)
          );
        })
        .slice(0, MAX_RESULTS_PER_SECTION)
        .map((budget) => ({
          id: budget.id,
          type: SEARCH_TYPES.BUDGET,
          title: budget.name || "Budget",
          subtitle: `${budget?.categoryName || "All Categories"} • ${formatAmount(budget?.amount || 0)}`,
          metadata: {
            amount: budget?.amount,
            spent: budget?.spent,
            remaining: budget?.remaining,
          },
          route: getRouteForResult(SEARCH_TYPES.BUDGET, budget.id),
        }));

      const matchedCategories = (categories || [])
        .filter((cat) => {
          const name = cat?.name || "";
          return name.toLowerCase().includes(queryLower);
        })
        .slice(0, MAX_RESULTS_PER_SECTION)
        .map((cat) => ({
          id: cat.id,
          type: SEARCH_TYPES.CATEGORY,
          title: cat.name || "Category",
          subtitle: cat?.type || "Custom category",
          icon: cat?.icon,
          color: cat?.color,
          route: getRouteForResult(SEARCH_TYPES.CATEGORY, cat.id),
        }));

      const matchedBills = (bills || [])
        .filter((bill) => {
          const name = bill?.name || "";
          const description = bill?.description || "";
          return (
            name.toLowerCase().includes(queryLower) ||
            description.toLowerCase().includes(queryLower)
          );
        })
        .slice(0, MAX_RESULTS_PER_SECTION)
        .map((bill) => {
          const dueDate = bill?.dueDate;
          const description = bill?.description || "";
          const frequency = bill?.frequency || "One-time";

          const subtitle = description || frequency;
          return {
            id: bill.id,
            type: SEARCH_TYPES.BILL,
            title: bill.name || "Bill",
            subtitle: subtitle,
            metadata: {
              amount: bill?.amount,
              dueDate: dueDate,
              frequency: frequency,
              description: description,
            },
            route: getRouteForResult(SEARCH_TYPES.BILL, bill.id),
          };
        });

      const matchedPaymentMethods = (paymentMethods || [])
        .filter((pm) => {
          const name = pm?.name || "";
          const type = pm?.type || "";
          return (
            name.toLowerCase().includes(queryLower) ||
            type.toLowerCase().includes(queryLower)
          );
        })
        .slice(0, MAX_RESULTS_PER_SECTION)
        .map((pm) => ({
          id: pm.id,
          type: SEARCH_TYPES.PAYMENT_METHOD,
          title: pm.name || "Payment Method",
          subtitle: pm?.type || "Payment method",
          icon: pm?.icon,
          color: pm?.color,
          route: getRouteForResult(SEARCH_TYPES.PAYMENT_METHOD, pm.id),
        }));

      const matchedFriends = (friends || [])
        .filter((friend) => {
          const name =
            `${friend?.firstName || ""} ${friend?.lastName || ""}`.trim();
          const email = friend?.email || "";
          return (
            name.toLowerCase().includes(queryLower) ||
            email.toLowerCase().includes(queryLower)
          );
        })
        .slice(0, MAX_RESULTS_PER_SECTION)
        .map((friend) => ({
          id: friend.id,
          type: SEARCH_TYPES.FRIEND,
          title:
            `${friend?.firstName || ""} ${friend?.lastName || ""}`.trim() ||
            friend?.email ||
            "Friend",
          subtitle: friend?.email || "",
          metadata: {
            email: friend?.email,
          },
          route: getRouteForResult(SEARCH_TYPES.FRIEND, friend.id),
        }));

      const matchedHelp = [];
      FAQ_CATEGORIES.forEach((category) => {
        category.faqs.forEach((faq, index) => {
          if (
            faq.question.toLowerCase().includes(queryLower) ||
            faq.answer.toLowerCase().includes(queryLower) ||
            category.title.toLowerCase().includes(queryLower)
          ) {
            matchedHelp.push({
              id: `help-${category.id}-${index}`,
              type: SEARCH_TYPES.HELP,
              title: faq.question,
              subtitle: category.title,
              metadata: { answer: faq.answer },
              route: `/support/help-center?q=${encodeURIComponent(faq.question)}`,
            });
          }
        });
      });

      return {
        expenses: matchedExpenses,
        budgets: matchedBudgets,
        categories: matchedCategories,
        bills: matchedBills,
        paymentMethods: matchedPaymentMethods,
        friends: matchedFriends,
        groups: [],
        users: [],
        help: matchedHelp.slice(0, MAX_RESULTS_PER_SECTION),
      };
    },
    [
      expenses,
      budgets,
      categories,
      bills,
      paymentMethods,
      friends,
      formatAmount,
      formatDateForSearch,
      currentMode,
    ],
  );

  const performApiSearch = useCallback(
    async (searchQuery, offset = 0) => {
      if (!searchQuery || searchQuery.length < 2 || !searchEnabled) {
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const requestId =
        offset === 0 ? requestIdRef.current + 1 : requestIdRef.current;
      requestIdRef.current = requestId;
      abortControllerRef.current = new AbortController();

      try {
        if (offset === 0) {
          setApiLoading(true);
          setError(null);
        } else {
          isLoadingMoreRef.current = true;
          setLoadingMore(true);
        }

        const response = await api.get(SEARCH_API_ENDPOINT, {
          params: {
            q: searchQuery,
            limit: PAGE_SIZE,
            offset,
            mode: currentMode,
          },
          signal: abortControllerRef.current.signal,
        });

        if (response.data) {

          const transformedResults = {
            expenses: (response.data.expenses || []).map((exp) => {

              const amount = exp.metadata?.amount || exp.amount || 0;
              const categoryName =
                exp.metadata?.categoryName ||
                exp.categoryName ||
                "Uncategorized";
              const comments = exp.metadata?.comments || "";
              const expDate = exp.metadata?.date;

              const subtitle = exp.subtitle || comments || categoryName;
              return {
                id: exp.id,
                type: SEARCH_TYPES.EXPENSE,
                title: exp.title || exp.name,
                subtitle: subtitle,
                metadata: exp.metadata || {},
                route: getRouteForResult(SEARCH_TYPES.EXPENSE, exp.id),
              };
            }),
            budgets: (response.data.budgets || []).map((budget) => {

              const amount = budget.metadata?.amount || budget.amount || 0;
              const categoryName =
                budget.metadata?.categoryName ||
                budget.categoryName ||
                "All Categories";
              return {
                id: budget.id,
                type: SEARCH_TYPES.BUDGET,
                title: budget.title || budget.name,
                subtitle: `${categoryName} • ${formatAmount(amount)}`,
                metadata: budget.metadata || {},
                route: getRouteForResult(SEARCH_TYPES.BUDGET, budget.id),
              };
            }),
            categories: (response.data.categories || []).map((cat) => ({
              id: cat.id,
              type: SEARCH_TYPES.CATEGORY,
              title: cat.title || cat.name,
              subtitle: cat.subtitle || cat.type || "",
              icon: cat.icon,
              color: cat.color,
              route: getRouteForResult(SEARCH_TYPES.CATEGORY, cat.id),
            })),
            bills: (response.data.bills || []).map((bill) => {

              const amount = bill.metadata?.amount || bill.amount || 0;
              const frequency =
                bill.metadata?.frequency || bill.frequency || "One-time";
              const description = bill.metadata?.description || "";
              const dueDate = bill.metadata?.dueDate;

              const subtitle = bill.subtitle || description || frequency;
              return {
                id: bill.id,
                type: SEARCH_TYPES.BILL,
                title: bill.title || bill.name,
                subtitle: subtitle,
                metadata: bill.metadata || {},
                route: getRouteForResult(SEARCH_TYPES.BILL, bill.id),
              };
            }),
            paymentMethods: (response.data.paymentMethods || []).map((pm) => ({
              id: pm.id,
              type: SEARCH_TYPES.PAYMENT_METHOD,
              title: pm.title || pm.name,
              subtitle: pm.subtitle || pm.type || "",
              icon: pm.icon,
              color: pm.color,
              route: getRouteForResult(SEARCH_TYPES.PAYMENT_METHOD, pm.id),
            })),
            friends: (response.data.friends || []).map((friend) => ({
              id: friend.id,
              type: SEARCH_TYPES.FRIEND,
              title: friend.title || friend.name,
              subtitle: friend.subtitle || friend.email || "",
              metadata: friend.metadata || {},
              route: getRouteForResult(SEARCH_TYPES.FRIEND, friend.id),
            })),
            groups: (response.data.groups || []).map((group) => ({
              id: group.id,
              type: SEARCH_TYPES.GROUP,
              title: group.title || group.name,
              subtitle: group.subtitle || "",
              metadata: group.metadata || {},
              route: getRouteForResult(SEARCH_TYPES.GROUP, group.id),
            })),
            users: (response.data.users || []).map((user) => ({
              id: user.id,
              type: SEARCH_TYPES.USER,
              title: user.title || user.metadata?.fullName || "User",
              subtitle: user.subtitle || user.metadata?.email || "",
              icon: user.icon || user.metadata?.profileImage,
              metadata: user.metadata || {},
              route: getRouteForResult(SEARCH_TYPES.USER, user.id),
            })),
            help: [],
          };

          if (requestId !== requestIdRef.current) {
            return;
          }

          nextOffsetRef.current = offset + PAGE_SIZE;
          setHasMore(hasMoreSections(response.data));
          setApiResults((previousResults) =>
            offset === 0
              ? transformedResults
              : mergeSearchResults(previousResults, transformedResults),
          );
        }
      } catch (err) {
        if (err.name !== "CanceledError" && err.code !== "ERR_CANCELED") {
          console.error("Search API error:", err);

        }
      } finally {
        if (offset === 0) {
          if (requestId === requestIdRef.current) {
            setApiLoading(false);
          }
        } else {
          isLoadingMoreRef.current = false;
          setLoadingMore(false);
        }
      }
    },
    [formatAmount, formatDateForSearch, currentMode, searchEnabled],
  );

  const handleQueryChange = useCallback(
    (queryOrEvent) => {

      const newQuery =
        typeof queryOrEvent === "string"
          ? queryOrEvent
          : (queryOrEvent?.target?.value ?? "");

      if (newQuery === lastQueryRef.current) return;
      lastQueryRef.current = newQuery;
      resetPagination();

      setQuery(newQuery);
      setSelectedIndex(0);

      setQuickActionResults(
        memoizedSearchQuickActions(newQuery, currentMode, featureFlags),
      );

      const localResults = performLocalSearch(newQuery);
      setApiResults((previousResults) =>
        newQuery.length >= MIN_QUERY_LENGTH
          ? keepPreviousWhenLocalEmpty(previousResults, localResults)
          : localResults,
      );

      if (newQuery && newQuery.length >= MIN_QUERY_LENGTH) {

        debouncerRef.current.debounce(() => {
          performApiSearch(newQuery);
        });
      } else {
        setApiLoading(false);
        debouncerRef.current.cancel();
      }
    },
    [performLocalSearch, performApiSearch, resetPagination, currentMode, featureFlags],
  );

  const loadMore = useCallback(() => {
    if (
      !hasMore ||
      apiLoading ||
      isLoadingMoreRef.current ||
      !query ||
      query.length < MIN_QUERY_LENGTH
    ) {
      return;
    }
    performApiSearch(query, nextOffsetRef.current);
  }, [hasMore, apiLoading, query, performApiSearch]);

  const allResults = useMemo(() => {
    const results = [];

    quickActionResults.forEach((action) => {
      results.push({
        ...action,
        section: action.section || "actions",
      });
    });

    const addSortedResults = (items, section) => {
      const safeItems = Array.isArray(items) ? items : [];
      if (safeItems.length > 0) {
        const sortedItems = query
          ? sortByRelevance(safeItems, query)
          : safeItems;
        sortedItems.forEach((item) => results.push({ ...item, section }));
      }
    };

    addSortedResults(apiResults.users, "users");
    addSortedResults(apiResults.expenses, "expenses");
    addSortedResults(apiResults.budgets, "budgets");
    addSortedResults(apiResults.categories, "categories");
    addSortedResults(apiResults.bills, "bills");
    addSortedResults(apiResults.paymentMethods, "payment_methods");
    addSortedResults(apiResults.friends, "friends");
    addSortedResults(apiResults.groups, "groups");
    addSortedResults(apiResults.help, "help");

    return results;
  }, [quickActionResults, apiResults, query]);

  const deferredResults = useDeferredValue(allResults);

  const groupedResults = useMemo(() => {
    const groups = {};

    deferredResults.forEach((result) => {
      const section = result.section || "actions";
      if (!groups[section]) {
        groups[section] = [];
      }
      groups[section].push(result);
    });

    const sortedGroups = {};
    SECTION_ORDER.forEach((section) => {
      if (groups[section] && groups[section].length > 0) {
        sortedGroups[section] = groups[section];
      }
    });

    return sortedGroups;
  }, [deferredResults]);

  const selectResult = useCallback(
    async (result) => {
      if (!result) return;

      const route = result.route;

      if (route === "#action:restartTour") {
        closeSearch();
        try {

          await dispatch(updateProfileAction({ isTourCompleted: false }));

          navigate("/dashboard");

        } catch (error) {
          console.error("Failed to restart tour:", error);
        }
        return;
      }

      if (route) {
        closeSearch();
        navigate(route);
      }
    },
    [navigate, closeSearch, dispatch],
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (!isOpen) return;

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          setSelectedIndex((prev) =>
            prev < allResults.length - 1 ? prev + 1 : 0,
          );
          break;

        case "ArrowUp":
          event.preventDefault();
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : allResults.length - 1,
          );
          break;

        case "Enter":
          event.preventDefault();
          if (allResults[selectedIndex]) {
            selectResult(allResults[selectedIndex]);
          }
          break;

        case "Escape":
          event.preventDefault();
          closeSearch();
          break;

        default:
          break;
      }
    },
    [isOpen, allResults, selectedIndex, selectResult, closeSearch],
  );

  useEffect(() => {
    const handleGlobalKeyDown = (event) => {

      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        if (!searchEnabled) {
          return;
        }
        event.preventDefault();
        if (isOpen) {
          closeSearch();
        } else {
          openSearch();
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isOpen, openSearch, closeSearch, searchEnabled]);

  useEffect(() => {
    return () => {
      debouncerRef.current.cancel();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {

    isOpen,
    query,
    loading: apiLoading,
    loadingMore,
    hasMore,
    loadMore,
    error,
    selectedIndex,

    allResults,
    flatResults: allResults,
    groupedResults,
    quickActionResults,
    apiResults,

    openSearch,
    closeSearch,
    handleQueryChange,
    handleKeyDown,
    selectResult,
    setSelectedIndex,
    setQuery,
  };
};

export default useUniversalSearch;
