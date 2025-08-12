"use client";

import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import type { Notification } from "@/types";

interface WebSocketNotificationData {
  id?: string | number;
  userId: string | number;
  title: string;
  body: string;
  createdAt?: string;
}

interface WebSocketArrayResponse {
  status: string;
  data: WebSocketNotificationData[];
}

// Type guard to check if the message is a single notification
function isSingleNotification(data: unknown): data is WebSocketNotificationData {
  return (
    typeof data === 'object' &&
    data !== null &&
    'userId' in data &&
    'title' in data &&
    'body' in data
  );
}

// Type guard to check if the message is an array response
function isArrayResponse(data: unknown): data is WebSocketArrayResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    'status' in data &&
    'data' in data &&
    Array.isArray((data as WebSocketArrayResponse).data)
  );
}

export class WebSocketService {
  private client: Client | null = null;
  private userId: string;
  private onMessageCallback: (notification: Notification) => void;

  constructor(userId: string, onMessage: (notification: Notification) => void) {
    this.userId = userId;
    this.onMessageCallback = onMessage;
  }

  connect() {
    this.client = new Client({
      webSocketFactory: () => new SockJS("https://api-auction.tenzorsoft.uz/ws"),
      debug: (str) => console.log("STOMP:", str),
      onConnect: () => {
        console.log("✅ Connected to WebSocket");
        this.subscribe();
        this.pullAllNotifications();
      },
      onStompError: (frame) => {
        console.error("❌ STOMP error:", frame);
      },
      onDisconnect: () => {
        console.log("🔌 Disconnected from WebSocket");
      },
      onWebSocketError: () => {
        console.error("❌ WebSocket error occurred");
      },
      onWebSocketClose: () => {
        console.log("🔌 WebSocket connection closed");
      }
    });

    this.client.activate();
  }

  private subscribe() {
    if (!this.client) return;

    // Subscribe to the topic as specified in the task
    this.client.subscribe(
      `/topic/notification/getAllNotifications/${this.userId}`,
      (message) => {
        try {
          console.log("📨 Received WebSocket message:", message.body);
          
          // Handle different message formats
          let parsed: unknown
          try {
            parsed = JSON.parse(message.body)
          } catch {
            console.error("❌ Failed to parse WebSocket message as JSON:", message.body)
            return
          }

          // Handle the message format from the task specification
          if (isSingleNotification(parsed)) {
            // Single notification format from task
            const notification: Notification = {
              id: typeof parsed.id === 'number' ? parsed.id : Date.now(),
              userId: parseInt(String(parsed.userId)) || 0,
              title: parsed.title,
              body: parsed.body,
              createdAt: parsed.createdAt || new Date().toISOString(),
              isRead: false,
            };
            
            console.log("✅ Processed single notification:", notification)
            this.onMessageCallback(notification)
          } else if (isArrayResponse(parsed)) {
            // Array of notifications format
            parsed.data.forEach((notificationData: WebSocketNotificationData) => {
              const notification: Notification = {
                id: typeof notificationData.id === 'number' ? notificationData.id : Date.now(),
                userId: parseInt(String(notificationData.userId)) || 0,
                title: notificationData.title,
                body: notificationData.body,
                createdAt: notificationData.createdAt || new Date().toISOString(),
                isRead: false,
              };
              
              console.log("✅ Processed array notification:", notification)
              this.onMessageCallback(notification)
            });
          } else {
            console.warn("⚠️ Unexpected WebSocket data format:", parsed);
          }
        } catch (error) {
          console.error("❌ Error processing WebSocket message:", error);
        }
      }
    );
  }

  sendMessage(destination: string, body: Record<string, unknown>, headers: Record<string, string> = {}) {
    if (this.client?.connected) {
      this.client.publish({
        destination,
        body: JSON.stringify(body),
        headers: {
          "content-type": "application/json",
          ...headers,
        },
      });
      console.log(`📤 Message sent to ${destination}:`, body);
    } else {
      console.warn("⚠️ WebSocket client not connected. Cannot send message.");
    }
  }

  pullAllNotifications() {
    this.sendMessage(`/app/notification/getAllNotifications/${this.userId}`, {
      userId: this.userId,
    });
    console.log(`📩 Pull request sent for user ${this.userId}`);
  }

  disconnect() {
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
  }

  isConnected(): boolean {
    return this.client?.connected || false;
  }

  reconnect() {
    if (this.client) {
      this.disconnect();
      setTimeout(() => this.connect(), 1000);
    }
  }
}
