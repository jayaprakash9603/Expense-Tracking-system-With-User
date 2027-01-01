import { useState, useEffect, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchFriendActivities,
  fetchUnreadCount,
  fetchActivitySummary,
  markActivityAsRead,
  markAllActivitiesAsRead,
  setActivityFilters,
  resetActivityFilters,
} from "../../../../Redux/FriendActivity/friendActivity.actions";

export const useFriendActivityData = (options = {}) => {
  const { autoFetch = true, friendId = null } = options;

  const dispatch = useDispatch();
  const [isInitialized, setIsInitialized] = useState(false);

  const {
    activities,
    loadingActivities,
    activitiesError,
    unreadCount,
    summary,
    filters,
  } = useSelector((state) => state.friendActivity);

  const fetchActivities = useCallback(async () => {
    const result = await dispatch(fetchFriendActivities());
    return result;
  }, [dispatch]);

  const refreshUnreadCount = useCallback(async () => {
    const result = await dispatch(fetchUnreadCount());
    return result;
  }, [dispatch]);

  const refreshSummary = useCallback(async () => {
    const result = await dispatch(fetchActivitySummary());
    return result;
  }, [dispatch]);

  const markAsRead = useCallback(
    async (activityId) => {
      const result = await dispatch(markActivityAsRead(activityId));
      return result;
    },
    [dispatch],
  );

  const markAllAsRead = useCallback(async () => {
    const result = await dispatch(markAllActivitiesAsRead());
    return result;
  }, [dispatch]);

  const updateFilters = useCallback(
    (newFilters) => {
      dispatch(setActivityFilters(newFilters));
    },
    [dispatch],
  );

  const clearFilters = useCallback(() => {
    dispatch(resetActivityFilters());
  }, [dispatch]);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      fetchActivities(),
      refreshUnreadCount(),
      refreshSummary(),
    ]);
  }, [fetchActivities, refreshUnreadCount, refreshSummary]);

  useEffect(() => {
    if (autoFetch && !isInitialized) {
      refreshAll();
      setIsInitialized(true);
    }
  }, [autoFetch, isInitialized, refreshAll]);

  const filteredByFriend = useMemo(() => {
    if (!friendId) return activities;
    return activities.filter(
      (activity) => String(activity.actorUserId) === String(friendId),
    );
  }, [activities, friendId]);

  return {

    activities: filteredByFriend,
    allActivities: activities,
    unreadCount,
    summary,
    filters,

    loading: loadingActivities,
    error: activitiesError,
    isInitialized,

    fetchActivities,
    refreshUnreadCount,
    refreshSummary,
    markAsRead,
    markAllAsRead,
    updateFilters,
    clearFilters,
    refreshAll,
  };
};

export default useFriendActivityData;
