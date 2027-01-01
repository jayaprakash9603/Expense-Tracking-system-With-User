import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Box, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useTheme } from "../../../hooks/useTheme";
import FloatingNotificationItem from "./FloatingNotificationItem";
import { getNotificationConfig } from "./constants/notificationTypes";
import { fetchNotificationPreferences as fetchNotificationPreferenceSettings } from "../../../Redux/NotificationPreferences/notificationPreferences.action";
import {
  publishGlobalMessage,
  clearGlobalMessage,
} from "../../../utils/messaging/globalMessageBus";

const MAX_VISIBLE_NOTIFICATIONS = 5;
const MAX_NOTIFICATION_HISTORY = 100;
const CLEAR_SUPPRESSION_DURATION_MS = 5 * 60 * 1000;
const PROCESSING_BATCH_SIZE = 10;
const PROCESSING_BATCH_DELAY_MS = 12;
const FLOATING_SUPPRESSION_MESSAGE_ID = "floating-notification-suppression";
const NOTIFICATION_POSITION = {
  top: "24px",
  right: "24px",
  bottom: "auto",
  left: "auto",
};

const MOBILE_NOTIFICATION_POSITION = {
  top: "16px",
  right: "16px",
  left: "16px",
  bottom: "auto",
};

const FloatingNotificationContainer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { colors, mode } = useTheme();
  const isDark = mode === "dark";
  const isMobile = useMediaQuery("(max-width: 768px)");

  const rawNotifications = useSelector(
    (state) => state.notifications?.notifications || []
  );
  const notifications = useMemo(() => {
    if (!rawNotifications || rawNotifications.length === 0) {
      return [];
    }
    if (rawNotifications.length <= MAX_NOTIFICATION_HISTORY) {
      return rawNotifications;
    }
    return rawNotifications.slice(-MAX_NOTIFICATION_HISTORY);
  }, [rawNotifications]);
  const legacyPreferences = useSelector(
    (state) => state.notifications?.preferences || null
  );
  const { preferences: managedPreferences, loading: preferencesLoading } =
    useSelector((state) => state.notificationPreferences || {});
  const preferences = managedPreferences || legacyPreferences;
  const audioRef = useRef(null);

  const soundEnabled = useMemo(() => {
    if (!preferences) return false;
    return (
      preferences.notificationSound === true &&
      preferences.masterEnabled !== false
    );
  }, [preferences]);

  const playNotificationSound = useCallback(() => {
    if (!soundEnabled) return;

    try {
      if (!audioRef.current) {
        audioRef.current = new Audio("/notification-sound.mp3");
        audioRef.current.volume = 0.5;
      }

      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((err) => {
        console.log("Could not play notification sound:", err);
      });
    } catch (error) {
      console.error("Error playing notification sound:", error);
    }
  }, [soundEnabled]);

  const [displayedNotifications, setDisplayedNotifications] = useState([]);
  const [queue, setQueue] = useState([]);
  const [suppressUntil, setSuppressUntil] = useState(null);
  const [suppressStartedAt, setSuppressStartedAt] = useState(null);
  const processedIds = useRef(new Set());
  const pendingRealtimeQueue = useRef([]);
  const processingTimerRef = useRef(null);
  const latestSuppressedRef = useRef(false);
  const clearSuppression = useCallback(() => {
    setSuppressUntil(null);
    setSuppressStartedAt(null);
  }, []);
  const isSuppressed = useMemo(() => {
    if (!suppressUntil) return false;
    return suppressUntil > Date.now();
  }, [suppressUntil]);

  useEffect(() => {
    if (!suppressUntil) return undefined;
    const remaining = suppressUntil - Date.now();
    if (remaining <= 0) {
      clearSuppression();
      return undefined;
    }
    const timer = setTimeout(() => clearSuppression(), remaining);
    return () => clearTimeout(timer);
  }, [suppressUntil, clearSuppression]);

  const clearProcessingTimer = useCallback(() => {
    if (processingTimerRef.current) {
      clearTimeout(processingTimerRef.current);
      processingTimerRef.current = null;
    }
  }, []);

  const displayNotification = useCallback(
    (notification) => {
      setDisplayedNotifications((current) => {
        if (current.length < MAX_VISIBLE_NOTIFICATIONS) {
          const config = getNotificationConfig(notification.type);
          if (config.sound) {
            playNotificationSound();
          }
          return [...current, notification];
        }
        setQueue((q) => [...q, notification]);
        return current;
      });
    },
    [playNotificationSound]
  );

  const processNextBatch = useCallback(() => {
    clearProcessingTimer();

    if (latestSuppressedRef.current) {
      pendingRealtimeQueue.current = [];
      return;
    }

    const batch = pendingRealtimeQueue.current.splice(0, PROCESSING_BATCH_SIZE);

    if (batch.length === 0) {
      return;
    }

    batch.forEach(displayNotification);

    if (pendingRealtimeQueue.current.length > 0) {
      processingTimerRef.current = setTimeout(
        processNextBatch,
        PROCESSING_BATCH_DELAY_MS
      );
    }
  }, [clearProcessingTimer, displayNotification]);

  const scheduleBatchProcessing = useCallback(() => {
    if (
      processingTimerRef.current ||
      pendingRealtimeQueue.current.length === 0
    ) {
      return;
    }

    processingTimerRef.current = setTimeout(
      processNextBatch,
      PROCESSING_BATCH_DELAY_MS
    );
  }, [processNextBatch]);

  const enqueueNotifications = useCallback(
    (incoming) => {
      if (!incoming || incoming.length === 0) {
        return;
      }

      incoming.forEach((notification) => {
        if (notification && notification.id) {
          processedIds.current.add(notification.id);
        }
      });

      pendingRealtimeQueue.current.push(...incoming);
      scheduleBatchProcessing();
    },
    [scheduleBatchProcessing]
  );

  useEffect(() => {
    latestSuppressedRef.current = isSuppressed;
    if (isSuppressed) {
      pendingRealtimeQueue.current = [];
      clearProcessingTimer();
    } else if (pendingRealtimeQueue.current.length > 0) {
      scheduleBatchProcessing();
    }
  }, [isSuppressed, clearProcessingTimer, scheduleBatchProcessing]);

  useEffect(
    () => () => {
      clearProcessingTimer();
      pendingRealtimeQueue.current = [];
    },
    [clearProcessingTimer]
  );

  const isInitialLoad = useRef(true);
  const preferencesFetchAttempted = useRef(false);

  useEffect(
    () => () => clearGlobalMessage(FLOATING_SUPPRESSION_MESSAGE_ID),
    []
  );

  useEffect(() => {
    if (
      !preferences &&
      !preferencesLoading &&
      !preferencesFetchAttempted.current
    ) {
      preferencesFetchAttempted.current = true;
      dispatch(fetchNotificationPreferenceSettings()).catch(() => {

        preferencesFetchAttempted.current = false;
      });
    }
  }, [dispatch, preferences, preferencesLoading]);

  const floatingNotificationsEnabled = useMemo(() => {
    if (!preferences) return false;

    if (preferences.masterEnabled === false) return false;

    if (preferences.floatingNotifications === false) return false;

    if (preferences.doNotDisturb === true) return false;

    return true;
  }, [preferences]);
  {
    console.log(
      "Floating Notifications Enabled:",
      floatingNotificationsEnabled
    );
  }

  useEffect(() => {
    if (!floatingNotificationsEnabled) {
      setDisplayedNotifications([]);
      setQueue([]);
      clearSuppression();
      clearGlobalMessage(FLOATING_SUPPRESSION_MESSAGE_ID);
      isInitialLoad.current = true;

      if (notifications && notifications.length > 0) {
        notifications.forEach((notification) => {
          if (notification && notification.id) {
            processedIds.current.add(notification.id);
          }
        });
      }
    }
  }, [floatingNotificationsEnabled, notifications, clearSuppression]);

  useEffect(() => {
    if (!floatingNotificationsEnabled) {
      return;
    }

    if (suppressUntil) {
      publishGlobalMessage({
        id: FLOATING_SUPPRESSION_MESSAGE_ID,
        renderer: "floatingSuppressionTicker",
        props: {
          suppressUntil,
          suppressStartedAt,
          onResume: clearSuppression,
        },
      });
    } else {
      clearGlobalMessage(FLOATING_SUPPRESSION_MESSAGE_ID);
    }
  }, [
    suppressUntil,
    suppressStartedAt,
    floatingNotificationsEnabled,
    clearSuppression,
  ]);

  const isNotificationTypeEnabled = useCallback(
    (notification) => {
      if (!preferences || !preferences.notificationPreferencesJson) {
        return true;
      }

      try {
        const prefs = JSON.parse(preferences.notificationPreferencesJson);
        const deliveryMethods =
          prefs.deliveryMethods?.[notification.type] || [];

        return deliveryMethods.includes("in_app");
      } catch (e) {
        console.error("Error parsing notification preferences:", e);
        return true;
      }
    },
    [preferences]
  );

  useEffect(() => {
    if (!floatingNotificationsEnabled) return;
    if (!notifications || notifications.length === 0) return;

    if (isInitialLoad.current) {
      console.log(
        "🚫 Initial load - marking existing notifications as processed, not displaying"
      );

      notifications.forEach((n) => {
        if (!n.isRead) {
          processedIds.current.add(n.id);
        }
      });
      isInitialLoad.current = false;
      return;
    }

    const newNotifications = notifications
      .filter((n) => !n.isRead && !processedIds.current.has(n.id))
      .filter((n) => isNotificationTypeEnabled(n));

    if (newNotifications.length === 0) return;

    if (isSuppressed) {
      newNotifications.forEach((notification) => {
        processedIds.current.add(notification.id);
      });
      return;
    }

    console.log("🎯 New real-time notifications to display:", newNotifications);

    enqueueNotifications(newNotifications);
  }, [
    notifications,
    floatingNotificationsEnabled,
    isNotificationTypeEnabled,
    isSuppressed,
    enqueueNotifications,
  ]);

  useEffect(() => {
    if (!floatingNotificationsEnabled) return;

    if (
      queue.length > 0 &&
      displayedNotifications.length < MAX_VISIBLE_NOTIFICATIONS
    ) {
      if (isSuppressed) return;
      const [nextNotification, ...remainingQueue] = queue;
      setQueue(remainingQueue);
      setDisplayedNotifications((current) => [...current, nextNotification]);

      const config = getNotificationConfig(nextNotification.type);
      if (config.sound) {
        playNotificationSound();
      }
    }
  }, [
    queue,
    displayedNotifications.length,
    floatingNotificationsEnabled,
    playNotificationSound,
    isSuppressed,
  ]);

  const handleClose = useCallback((notificationId) => {
    setDisplayedNotifications((current) =>
      current.filter((n) => n.id !== notificationId)
    );
  }, []);

  const handleClick = useCallback(
    (notification) => {
      console.log("🖱️ Notification clicked:", notification);

      try {

        handleClose(notification.id);

        switch (notification.type) {
          case "FRIEND_REQUEST_RECEIVED":
          case "FRIEND_REQUEST_ACCEPTED":
          case "FRIEND_REQUEST_REJECTED":
            navigate("/friends");
            break;

          case "EXPENSE_ADDED":
          case "EXPENSE_UPDATED":
          case "EXPENSE_SHARED":
            if (notification.expenseId) {
              navigate(`/expenses/${notification.expenseId}`);
            } else {
              navigate("/expenses");
            }
            break;

          case "BUDGET_THRESHOLD_WARNING":
          case "BUDGET_EXCEEDED":
          case "BUDGET_CREATED":
          case "BUDGET_UPDATED":
            if (notification.budgetId) {
              navigate(`/budget/${notification.budgetId}`);
            } else {
              navigate("/budget");
            }
            break;

          case "BILL_DUE_SOON":
          case "BILL_OVERDUE":
          case "BILL_PAID":
          case "BILL_REMINDER":
            if (notification.billId) {
              navigate(`/bills/${notification.billId}`);
            } else {
              navigate("/bills");
            }
            break;

          case "NEW_MESSAGE":
            if (notification.chatId) {
              navigate(`/chat/${notification.chatId}`);
            } else {
              navigate("/chat");
            }
            break;

          default:

            navigate("/notifications");
        }
      } catch (error) {
        console.error("Error handling notification click:", error);
      }
    },
    [navigate, handleClose]
  );

  const handleClearAll = useCallback(() => {
    setDisplayedNotifications([]);
    setQueue([]);
    if (notifications && notifications.length > 0) {
      notifications.forEach((notification) => {
        if (notification && notification.id) {
          processedIds.current.add(notification.id);
        }
      });
    }
    const now = Date.now();
    setSuppressStartedAt(now);
    setSuppressUntil(now + CLEAR_SUPPRESSION_DURATION_MS);
  }, [notifications]);
  useEffect(() => {
    const interval = setInterval(() => {

      if (processedIds.current.size > MAX_NOTIFICATION_HISTORY) {
        const idsArray = Array.from(processedIds.current);
        processedIds.current = new Set(
          idsArray.slice(-MAX_NOTIFICATION_HISTORY)
        );
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  if (!floatingNotificationsEnabled) {
    return null;
  }

  if (displayedNotifications.length === 0) {
    return null;
  }

  return (
    <>

      <Box
        sx={{
          position: "fixed",
          ...(isMobile ? MOBILE_NOTIFICATION_POSITION : NOTIFICATION_POSITION),
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          pointerEvents: "none",
          maxHeight: "calc(100vh - 48px)",
          overflow: "visible",
        }}
      >

        {(displayedNotifications.length > 0 || queue.length > 0) && (
          <Box
            onClick={handleClearAll}
            sx={{
              mb: 1,
              mr: 1,
              px: 2,
              py: 0.75,
              borderRadius: "20px",
              backgroundColor: isDark
                ? "rgba(26, 26, 26, 0.95)"
                : "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(10px)",
              boxShadow: isDark
                ? "0 4px 12px rgba(0, 0, 0, 0.3)"
                : "0 4px 12px rgba(0, 0, 0, 0.1)",
              color: isDark ? "#ef4444" : "#dc2626",
              fontSize: "11px",
              fontWeight: 600,
              pointerEvents: "auto",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: isDark
                  ? "rgba(239, 68, 68, 0.15)"
                  : "rgba(220, 38, 38, 0.1)",
                transform: "translateY(-2px)",
                boxShadow: isDark
                  ? "0 6px 16px rgba(0, 0, 0, 0.4)"
                  : "0 6px 16px rgba(0, 0, 0, 0.15)",
              },
            }}
          >
            <CloseIcon sx={{ fontSize: 14 }} />
            Clear All
          </Box>
        )}

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0,
            pointerEvents: "auto",
            maxHeight: "100%",
            overflow: "visible",
          }}
        >
          {displayedNotifications.map((notification, index) => (
            <FloatingNotificationItem
              key={notification.id}
              notification={notification}
              onClose={handleClose}
              onClick={handleClick}
              colors={colors}
              isDark={isDark}
              index={index}
              pauseOnHover={true}
            />
          ))}
        </Box>

        {queue.length > 0 && (
          <Box
            sx={{
              mt: 1,
              mr: 1,
              px: 2,
              py: 0.75,
              borderRadius: "20px",
              backgroundColor: isDark
                ? "rgba(26, 26, 26, 0.95)"
                : "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(10px)",
              boxShadow: isDark
                ? "0 4px 12px rgba(0, 0, 0, 0.3)"
                : "0 4px 12px rgba(0, 0, 0, 0.1)",
              color: isDark ? colors.text_primary : colors.text_secondary,
              fontSize: "11px",
              fontWeight: 600,
              pointerEvents: "auto",
              animation: "fadeIn 0.3s ease",
              "@keyframes fadeIn": {
                from: { opacity: 0, transform: "translateY(-10px)" },
                to: { opacity: 1, transform: "translateY(0)" },
              },
            }}
          >
            +{queue.length} more notification{queue.length > 1 ? "s" : ""}
          </Box>
        )}
      </Box>

      <audio ref={audioRef} preload="auto" style={{ display: "none" }}>
        <source src="/notification-sound.mp3" type="audio/mpeg" />
      </audio>
    </>
  );
};

export default React.memo(FloatingNotificationContainer);
