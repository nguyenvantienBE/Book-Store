import { Client } from '@stomp/stompjs';

class WebSocketService {
  constructor() {
    this.client = null;
    this.connected = false;
  }

  connect(onMessageReceived) {
    try {
      this.client = new Client({
        brokerURL: 'ws://localhost:8080/ws',
        debug: (str) => {
          console.log('STOMP: ' + str);
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        onConnect: () => {
          console.log('WebSocket Connected');
          this.connected = true;
          
          // Subscribe to book notifications
          this.client.subscribe('/topic/books', (message) => {
            const notification = JSON.parse(message.body);
            onMessageReceived(notification);
          });
        },
        onStompError: (frame) => {
          console.error('STOMP error:', frame);
        },
        onWebSocketError: (error) => {
          console.error('WebSocket error:', error);
        },
      });

      this.client.activate();
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
    }
  }

  disconnect() {
    if (this.client) {
      try {
        this.client.deactivate();
        this.connected = false;
        console.log('WebSocket Disconnected');
      } catch (error) {
        console.error('Error disconnecting WebSocket:', error);
      }
    }
  }

  isConnected() {
    return this.connected;
  }
}

export default new WebSocketService();
