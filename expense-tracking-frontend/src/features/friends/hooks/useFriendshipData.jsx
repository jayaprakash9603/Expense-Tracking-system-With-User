import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchFriendship } from "../../../Redux/Friends/friends.action";
import { fetchFriendsDetailed } from "../../../Redux/Friends/friendsActions";
import { fetchCashflowExpenses } from "../../../Redux/Expenses/expense.action";

export const useFriendshipData = (friendId, options = {}) => {
  const {
    autoFetch = true,
    fetchExpenses = false,
    expenseFilters = {
      activeRange: "month",
      offset: 0,
      flowTab: "all",
      search: "",
    },
  } = options;

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    friendship,
    friends,
    loading: friendsLoading,
  } = useSelector((state) => state.friends);
  const { loading: expensesLoading } = useSelector((state) => state.expenses);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [showFriendInfo, setShowFriendInfo] = useState(true);

  const loading = friendsLoading || expensesLoading || isRefreshing;

  const fetchFriendshipData = useCallback(
    async (targetFriendId) => {
      if (!targetFriendId || targetFriendId === "undefined") return;

      try {
        setError(null);
        await dispatch(fetchFriendship(targetFriendId));
      } catch (err) {
        console.error("Error fetching friendship data:", err);
        setError("Failed to load friendship data");
      }
    },
    [dispatch]
  );

  const fetchFriendsData = useCallback(async () => {
    try {
      setError(null);
      await dispatch(fetchFriendsDetailed());
    } catch (err) {
      console.error("Error fetching friends data:", err);
      setError("Failed to load friends data");
    }
  }, [dispatch]);

  const fetchExpensesData = useCallback(
    async (targetFriendId, filters = expenseFilters) => {
      if (!fetchExpenses || !targetFriendId) return;

      try {
        setError(null);
        const { activeRange, offset, flowTab, search } = filters;
        await dispatch(
          fetchCashflowExpenses({
            range: activeRange,
            offset,
            flowType: flowTab === "all" ? null : flowTab,

            targetId: targetFriendId,
            groupBy: false,
          })
        );
      } catch (err) {
        console.error("Error fetching expenses data:", err);
        setError("Failed to load expenses data");
      }
    },
    [dispatch, fetchExpenses, expenseFilters]
  );

  const handleRouteChange = useCallback(
    async (newFriendId) => {
      try {
        if (!newFriendId || newFriendId === friendId) return;

        const currentPath = window.location.pathname;
        const basePath = currentPath.replace(`/${friendId}`, "");
        navigate(`${basePath}/${newFriendId}`);
      } catch (error) {
        console.error("Error changing route:", error);
        setError("Failed to navigate to friend's page");
      }
    },
    [navigate, friendId]
  );

  const refreshData = useCallback(
    async (targetFriendId = friendId, filters = expenseFilters) => {
      if (!targetFriendId || targetFriendId === "undefined") return;

      try {
        setIsRefreshing(true);
        setError(null);

        const promises = [
          fetchFriendshipData(targetFriendId),
          fetchFriendsData(),
        ];

        if (fetchExpenses) {
          promises.push(fetchExpensesData(targetFriendId, filters));
        }

        await Promise.all(promises);
      } catch (error) {
        console.error("Error refreshing data:", error);
        setError("Error loading friend data. Please try again.");
      } finally {
        setIsRefreshing(false);
      }
    },
    [
      friendId,
      fetchFriendshipData,
      fetchFriendsData,
      fetchExpensesData,
      fetchExpenses,
      expenseFilters,
    ]
  );

  useEffect(() => {
    if (autoFetch) {

      fetchFriendsData();

      if (friendId && friendId !== "undefined") {
        fetchFriendshipData(friendId);

        if (fetchExpenses) {
          fetchExpensesData(friendId);
        }
      }
    }
  }, [
    autoFetch,
    friendId,
    fetchFriendsData,
    fetchFriendshipData,
    fetchExpensesData,
    fetchExpenses,
  ]);

  const getCurrentFriend = useCallback(() => {
    if (!friendId || !friends || friends.length === 0) return null;
    return friends.find(
      (friend) => friend.id?.toString() === friendId?.toString()
    );
  }, [friendId, friends]);

  const hasAccess = useCallback(() => {
    if (!friendship) return false;
    return (
      friendship.status === "ACCEPTED" &&
      (friendship.requesterAccess !== "NONE" ||
        friendship.recipientAccess !== "NONE")
    );
  }, [friendship]);

  const getAccessLevel = useCallback(() => {
    if (!friendship) return "NONE";

    return friendship.requesterAccess || friendship.recipientAccess || "NONE";
  }, [friendship]);

  const toggleFriendInfo = useCallback(() => {
    setShowFriendInfo((prev) => !prev);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {

    friendship,
    friends: friends || [],
    currentFriend: getCurrentFriend(),

    loading,
    isRefreshing,
    error,
    showFriendInfo,

    hasAccess: hasAccess(),
    accessLevel: getAccessLevel(),

    refreshData,
    handleRouteChange,
    fetchFriendshipData,
    fetchFriendsData,
    fetchExpensesData,
    toggleFriendInfo,
    setShowFriendInfo,
    clearError,

    isValidFriendId: friendId && friendId !== "undefined",
  };
};

export default useFriendshipData;
