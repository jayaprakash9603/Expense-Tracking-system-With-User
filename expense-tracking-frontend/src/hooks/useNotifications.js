import { useState, useEffect, useCallback, useRef } from "react";
import notificationWebSocketService from "../services/notificationWebSocket";

const useNotifications = ({
  userId,
  autoConnect = true,
  enabled = true,
  onNewNotification,
} = {}) => {
  const [notifications, setNotifications] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const subscriptionsRef = useRef([]);

  const addNotification = useCallback(
    (notification) => {
      const formattedNotification = {
        ...notification,
        id: notification.id || Date.now(),
        timestamp: notification.timestamp || new Date().toISOString(),
        read: notification.read || notification.isRead || false,
      };

      setNotifications((prev) => [formattedNotification, ...prev]);

      if (!formattedNotification.read) {
        setUnreadCount((prev) => prev + 1);
      }

      if (onNewNotification) {
        onNewNotification(formattedNotification);
      }

      if (Notification.permission === "granted") {
        new Notification(formattedNotification.title || "New Notification", {
          body: formattedNotification.message || "",
          icon: "/notification-icon.png",
          tag: `notification-${formattedNotification.id}`,
        });
      }
    },
    [onNewNotification]
  );

  const markAsRead = useCallback((notificationId) => {
    setNotifications((prev) =>
      prev.map((n) => {
        if (n.id === notificationId && !n.read) {
          setUnreadCount((count) => Math.max(0, count - 1));
          return { ...n, read: true };
        }
        return n;
      })
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  const deleteNotification = useCallback((notificationId) => {
    setNotifications((prev) => {
      const notification = prev.find((n) => n.id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
      return prev.filter((n) => n.id !== notificationId);
    });
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  const connect = useCallback(() => {
    if (!userId) return;

    notificationWebSocketService.connect({
      token: localStorage.getItem("jwt"),
      onConnect: () => setIsConnected(true),
      onError: () => setIsConnected(false),
      onDisconnect: () => setIsConnected(false),
    });
  }, [userId]);

  const disconnect = useCallback(() => {

    subscriptionsRef.current.forEach((subscription) => {
      if (subscription && subscription.unsubscribe) {
        subscription.unsubscribe();
      }
    });
    subscriptionsRef.current = [];

    notificationWebSocketService.disconnect();
    setIsConnected(false);
  }, []);

  const subscribeToAllTopics = useCallback(() => {
    if (!userId || !isConnected) return;

    const userNotifSub =
      notificationWebSocketService.subscribeToUserNotifications(
        userId,
        (notification) => {
          if (
            notification &&
            (notification.type === "SUBSCRIPTION_CONFIRMED" ||
              notification.type === "SYSTEM_MESSAGE" ||
              notification.type === "CONNECTION_ACK")
          ) {
            return;
          }
          addNotification(notification);
        }
      );

    subscriptionsRef.current = [userNotifSub].filter(Boolean);
  }, [userId, isConnected, addNotification]);

  const requestNotificationPermission = useCallback(async () => {
    if (!("Notification" in window)) return false;

    if (Notification.permission === "granted") {
      return true;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }

    return false;
  }, []);

  useEffect(() => {
    if (!enabled) {
      disconnect();
      return undefined;
    }

    if (autoConnect && userId) {
      connect();
    }

    return () => {
      if (autoConnect) {
        disconnect();
      }
    };
  }, [enabled, autoConnect, userId, connect, disconnect]);

  useEffect(() => {
    if (isConnected && userId) {
      subscribeToAllTopics();
    }
  }, [isConnected, userId, subscribeToAllTopics]);

  useEffect(() => {
    const count = notifications.filter((n) => !n.read).length;
    setUnreadCount(count);
  }, [notifications]);

  return {

    notifications,
    isConnected,
    unreadCount,

    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    connect,
    disconnect,
    requestNotificationPermission,

    service: notificationWebSocketService,
  };
};

export default useNotifications;
