import { useState, useMemo, useCallback } from "react";
import {
  SERVICES,
  ACTIONS,
  READ_STATUS,
  SORT_OPTIONS,
  SORT_ORDER,
  TIME_RANGES,
  DEFAULT_FILTERS,
} from "../constants";
import { getSearchableText } from "../utils";
import dayjs from "dayjs";

export const useFriendActivityFilters = (activities = []) => {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateFilters = useCallback((updates) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.searchTerm !== "" ||
      filters.serviceFilter !== SERVICES.ALL ||
      filters.actionFilter !== ACTIONS.ALL ||
      filters.friendFilter !== null ||
      filters.timeRange !== TIME_RANGES.ALL ||
      filters.readStatus !== READ_STATUS.ALL
    );
  }, [filters]);

  const filterByTimeRange = useCallback((items, timeRange, dateRange) => {
    if (timeRange === TIME_RANGES.ALL && !dateRange) return items;

    const now = dayjs();

    return items.filter((activity) => {
      const activityDate = dayjs(activity.timestamp);

      switch (timeRange) {
        case TIME_RANGES.TODAY:
          return activityDate.isSame(now, "day");
        case TIME_RANGES.WEEK:
          return activityDate.isAfter(now.subtract(7, "day"));
        case TIME_RANGES.MONTH:
          return activityDate.isAfter(now.subtract(30, "day"));
        case TIME_RANGES.CUSTOM:
          if (dateRange?.start && dateRange?.end) {
            return (
              activityDate.isAfter(dayjs(dateRange.start).subtract(1, "day")) &&
              activityDate.isBefore(dayjs(dateRange.end).add(1, "day"))
            );
          }
          return true;
        default:
          return true;
      }
    });
  }, []);

  const filteredActivities = useMemo(() => {
    let result = [...activities];

    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      result = result.filter((activity) =>
        getSearchableText(activity).includes(searchLower),
      );
    }

    if (filters.serviceFilter !== SERVICES.ALL) {
      result = result.filter(
        (activity) => activity.sourceService === filters.serviceFilter,
      );
    }

    if (filters.actionFilter !== ACTIONS.ALL) {
      result = result.filter(
        (activity) => activity.action === filters.actionFilter,
      );
    }

    if (filters.friendFilter !== null) {
      result = result.filter(
        (activity) =>
          String(activity.actorUserId) === String(filters.friendFilter),
      );
    }

    result = filterByTimeRange(result, filters.timeRange, filters.dateRange);

    if (filters.readStatus !== READ_STATUS.ALL) {
      const isRead = filters.readStatus === READ_STATUS.READ;
      result = result.filter((activity) => activity.isRead === isRead);
    }

    result.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case SORT_OPTIONS.TIMESTAMP:
          comparison = dayjs(b.timestamp).diff(dayjs(a.timestamp));
          break;
        case SORT_OPTIONS.ACTION:
          comparison = (a.action || "").localeCompare(b.action || "");
          break;
        case SORT_OPTIONS.SERVICE:
          comparison = (a.sourceService || "").localeCompare(
            b.sourceService || "",
          );
          break;
        case SORT_OPTIONS.AMOUNT:
          comparison = (b.amount || 0) - (a.amount || 0);
          break;
        case SORT_OPTIONS.FRIEND:
          comparison = (a.actorUserName || "").localeCompare(
            b.actorUserName || "",
          );
          break;
        default:
          comparison = dayjs(b.timestamp).diff(dayjs(a.timestamp));
      }

      return filters.sortOrder === SORT_ORDER.ASC ? -comparison : comparison;
    });

    return result;
  }, [activities, filters, filterByTimeRange]);

  const filterStats = useMemo(() => {
    const total = activities.length;
    const filtered = filteredActivities.length;
    const unread = filteredActivities.filter((a) => !a.isRead).length;

    return {
      total,
      filtered,
      unread,
      hidden: total - filtered,
    };
  }, [activities, filteredActivities]);

  const uniqueFriends = useMemo(() => {
    const friendMap = new Map();

    activities.forEach((activity) => {
      if (activity.actorUserId && !friendMap.has(activity.actorUserId)) {
        friendMap.set(activity.actorUserId, {
          id: activity.actorUserId,
          name: activity.actorUserName || `User ${activity.actorUserId}`,
          user: activity.actorUser,
        });
      }
    });

    return Array.from(friendMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [activities]);

  return {

    filters,

    filteredActivities,
    filterStats,

    uniqueFriends,
    hasActiveFilters,

    updateFilter,
    updateFilters,
    resetFilters,
  };
};

export default useFriendActivityFilters;
