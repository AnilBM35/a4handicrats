import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import { API_CONFIG } from '../api/apiConfig';

class ChatService {
    constructor() {
        this.client = null;
        this.subscriptions = new Map();
        this.isConnected = false;
        this.connectionCallbacks = [];
    }

    connect(onConnect) {
        // If already connected, execute callback immediately
        if (this.client && this.client.connected) {
            if (onConnect) onConnect();
            return;
        }

        // If connecting (active but not connected), queue the callback
        if (this.client && this.client.active) {
            if (onConnect) this.connectionCallbacks.push(onConnect);
            return;
        }

        // Initialize connection
        if (onConnect) this.connectionCallbacks.push(onConnect);

        const socket = new SockJS(`${API_CONFIG.BASE_URL.replace('/api', '')}/ws-chat`);
        this.client = new Client({
            webSocketFactory: () => socket,
            debug: (str) => {
                // console.log(str);
            },
            onConnect: (frame) => {
                console.log('Connected to Chat: ' + frame);
                this.isConnected = true;
                // Execute all queued callbacks
                this.connectionCallbacks.forEach(cb => cb());
                this.connectionCallbacks = [];
            },
            onStompError: (frame) => {
                console.error('STOMP error: ' + frame.headers['message']);
                this.isConnected = false;
            },
            onWebSocketClose: () => {
                this.isConnected = false;
                console.log('WebSocket closed');
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        this.client.activate();
    }

    subscribe(bulkOrderId, onMessageReceived) {
        if (!this.client || !this.client.active) {
            this.connect(() => this._doSubscribe(bulkOrderId, onMessageReceived));
            return;
        }
        this._doSubscribe(bulkOrderId, onMessageReceived);
    }

    _doSubscribe(bulkOrderId, onMessageReceived) {
        if (this.subscriptions.has(bulkOrderId)) return;

        const subscription = this.client.subscribe(
            `/topic/bulk-order-${bulkOrderId}`,
            (message) => {
                onMessageReceived(JSON.parse(message.body));
            }
        );

        this.subscriptions.set(bulkOrderId, subscription);
    }

    unsubscribe(bulkOrderId) {
        const subscription = this.subscriptions.get(bulkOrderId);
        if (subscription) {
            subscription.unsubscribe();
            this.subscriptions.delete(bulkOrderId);
        }
    }

    sendMessage(bulkOrderId, senderId, content) {
        if (!this.client || !this.client.active) {
            console.error('ChatService not connected, attempting to reconnect...');
            this.connect(() => {
                this.client.publish({
                    destination: `/app/chat.sendMessage/${bulkOrderId}`,
                    body: JSON.stringify({ senderId, content }),
                });
            });
            return;
        }

        this.client.publish({
            destination: `/app/chat.sendMessage/${bulkOrderId}`,
            body: JSON.stringify({ senderId, content }),
        });
    }

    async getChatHistory(bulkOrderId) {
        const response = await fetch(`${API_CONFIG.BASE_URL}/chat/history/${bulkOrderId}`, {
            headers: API_CONFIG.HEADERS,
        });
        if (!response.ok) {
            throw new Error('Failed to fetch chat history');
        }
        return response.json();
    }

    disconnect() {
        if (this.client) {
            this.client.deactivate();
            this.client = null;
            this.subscriptions.clear();
            this.isConnected = false;
        }
    }
}

export const chatService = new ChatService();
