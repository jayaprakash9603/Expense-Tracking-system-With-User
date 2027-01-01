import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { NOTIFICATION_WS_URL } from "../config/api";

class SocketService {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.subscriptions = new Map();
  }

  connectAndTest(userId) {
    const jwt = localStorage.getItem("jwt") || "";

    this.client = new Client({
      webSocketFactory: () => new SockJS(NOTIFICATION_WS_URL),
      connectHeaders: {
        Authorization: `Bearer ${jwt}`,
      },
      debug: () => {},
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,

      onConnect: () => {
        this.isConnected = true;
        this.subscribeToUserNotifications(userId);
        this.sendSubscriptionMessage(userId);
      },

      onStompError: () => {
        this.isConnected = false;
      },

      onWebSocketClose: () => {
        this.isConnected = false;
      },

      onWebSocketError: () => {},
    });

    this.client.activate();
  }

  subscribeToUserNotifications(userId) {
    const topic = `/topic/user/${userId}/notifications`;

    try {
      const subscription = this.client.subscribe(
        topic,
        () => {},
        {}
      );

      this.subscriptions.set(topic, subscription);
    } catch {

    }
  }

  sendSubscriptionMessage(userId) {
    try {
      this.client.publish({
        destination: "/app/notifications/subscribe",
        body: userId.toString(),
      });
    } catch {

    }
  }

  disconnect() {
    if (this.client) {
      this.subscriptions.forEach((subscription) => {
        subscription.unsubscribe();
      });
      this.subscriptions.clear();

      this.client.deactivate();
      this.client = null;
      this.isConnected = false;
    }
  }

  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      hasClient: !!this.client,
      subscriptionCount: this.subscriptions.size,
      subscriptions: Array.from(this.subscriptions.keys()),
    };
  }
}

const socketService = new SocketService();

window.socketService = socketService;

export default socketService;

window.testNotifications = (userId) => {
  if (!userId) return;
  socketService.connectAndTest(userId);
};
