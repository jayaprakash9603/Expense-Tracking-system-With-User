import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { NOTIFICATION_WS_URL } from "../config/api";

const RECONNECT_DELAY = 5000;

const NOTIFICATION_TOPICS = {

  USER_NOTIFICATIONS: (userId) => `/topic/user/${userId}/notifications`,

  SYSTEM_NOTIFICATIONS: "/topic/notifications",

  FRIEND_REQUESTS: (userId) => `/topic/user/${userId}/notifications`,
  BUDGET_ALERTS: (userId) => `/topic/user/${userId}/notifications`,
  BILL_REMINDERS: (userId) => `/topic/user/${userId}/notifications`,
  EXPENSE_UPDATES: (userId) => `/topic/user/${userId}/notifications`,
};

class NotificationWebSocketService {
  constructor() {
    this.client = null;
    this.subscriptions = new Map();
    this.isConnected = false;
    this.reconnectTimeout = null;
    this.listeners = new Map();
  }

  connect({ token, onConnect, onError, onDisconnect } = {}) {
    if (this.client && this.isConnected) return;

    const jwt = token || localStorage.getItem("jwt") || "";

    this.client = new Client({
      webSocketFactory: () => new SockJS(NOTIFICATION_WS_URL),
      connectHeaders: {
        Authorization: `Bearer ${jwt}`,
      },
      debug: () => {},
      reconnectDelay: RECONNECT_DELAY,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,

      onConnect: (connectFrame) => {
        this.isConnected = true;

        this.resubscribeAll();

        if (onConnect) {
          onConnect(connectFrame);
        }
      },

      onStompError: (errorFrame) => {
        this.isConnected = false;

        if (onError) {
          onError(errorFrame);
        }
      },

      onWebSocketClose: (closeEvent) => {
        this.isConnected = false;

        if (onDisconnect) {
          onDisconnect(closeEvent);
        }
      },

      onWebSocketError: (event) => {
        if (onError) onError(event);
      },
    });

    this.client.activate();
  }

  disconnect() {
    if (this.client) {
      this.client.deactivate();
      this.subscriptions.clear();
      this.listeners.clear();
      this.isConnected = false;
      this.client = null;
    }
  }

  subscribe(topic, callback, headers = {}) {
    if (!this.client || !this.isConnected) {

      if (!this.listeners.has(topic)) {
        this.listeners.set(topic, []);
      }
      this.listeners.get(topic).push({ callback, headers });
      return null;
    }

    try {
      const subscription = this.client.subscribe(
        topic,
        (message) => {
          try {
            const payload = message.body ? JSON.parse(message.body) : null;
            callback(payload, message);
          } catch {
            callback(message.body, message);
          }
        },
        headers
      );

      this.subscriptions.set(topic, subscription);

      if (!this.listeners.has(topic)) {
        this.listeners.set(topic, []);
      }
      this.listeners.get(topic).push({ callback, headers });

      return {
        unsubscribe: () => {
          this.unsubscribe(topic);
        },
      };
    } catch {
      return null;
    }
  }

  unsubscribe(topic) {
    const subscription = this.subscriptions.get(topic);
    if (subscription) {
      subscription.unsubscribe();
      this.subscriptions.delete(topic);
      this.listeners.delete(topic);
    }
  }

  resubscribeAll() {
    const topicsToResubscribe = Array.from(this.listeners.entries());
    this.listeners.clear();
    this.subscriptions.clear();

    topicsToResubscribe.forEach(([topic, callbacks]) => {
      callbacks.forEach(({ callback, headers }) => {
        this.subscribe(topic, callback, headers);
      });
    });
  }

  subscribeToUserNotifications(userId, callback) {
    const topic = NOTIFICATION_TOPICS.USER_NOTIFICATIONS(userId);
    const subscription = this.subscribe(topic, callback);

    if (this.isConnected) {
      this.send("/app/notifications/subscribe", userId.toString());
    }

    return subscription;
  }

  subscribeToFriendRequests(userId, callback) {

    return this.subscribeToUserNotifications(userId, (notification) => {

      if (
        notification &&
        (notification.type === "FRIEND_REQUEST_RECEIVED" ||
          notification.type === "FRIEND_REQUEST_ACCEPTED" ||
          notification.type === "FRIEND_REQUEST_REJECTED")
      ) {
        callback(notification);
      }
    });
  }

  subscribeToBudgetAlerts(userId, callback) {

    return this.subscribeToUserNotifications(userId, (notification) => {

      if (
        notification &&
        (notification.type === "BUDGET_EXCEEDED" ||
          notification.type === "BUDGET_WARNING" ||
          notification.type === "BUDGET_LIMIT_APPROACHING")
      ) {
        callback(notification);
      }
    });
  }

  subscribeToBillReminders(userId, callback) {

    return this.subscribeToUserNotifications(userId, (notification) => {

      if (
        notification &&
        (notification.type === "BILL_DUE_REMINDER" ||
          notification.type === "BILL_OVERDUE" ||
          notification.type === "BILL_PAID")
      ) {
        callback(notification);
      }
    });
  }

  subscribeToExpenseUpdates(userId, callback) {

    return this.subscribeToUserNotifications(userId, (notification) => {

      if (
        notification &&
        (notification.type === "EXPENSE_ADDED" ||
          notification.type === "EXPENSE_UPDATED" ||
          notification.type === "EXPENSE_DELETED")
      ) {
        callback(notification);
      }
    });
  }

  send(destination, body, headers = {}) {
    if (!this.client || !this.isConnected) return;

    try {
      this.client.publish({
        destination,
        body: typeof body === "string" ? body : JSON.stringify(body),
        headers,
      });
    } catch {

    }
  }

  isWebSocketConnected() {
    return this.isConnected && this.client && this.client.connected;
  }
}

const notificationWebSocketService = new NotificationWebSocketService();

export default notificationWebSocketService;
export { NotificationWebSocketService, NOTIFICATION_TOPICS };
