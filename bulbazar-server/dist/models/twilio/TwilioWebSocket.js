"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwilioWebSocket = void 0;
const ws_1 = require("ws");
class TwilioWebSocket {
    constructor(socket) {
        this.listeners = {};
        this.socket = socket;
        this.socket.on('message', (data) => this.handleMessage(data));
    }
    on(event, callback) {
        this.listeners[event] = callback;
    }
    isOpen() {
        return this.socket.readyState === ws_1.WebSocket.OPEN;
    }
    send(data) {
        this.socket.send(data);
        0;
    }
    handleMessage(data) {
        const msg = this.parseMessage(data);
        if (!msg)
            return;
        const eventType = msg.event;
        this.listeners[eventType]?.(msg.media?.payload);
    }
    parseMessage(data) {
        try {
            return JSON.parse(data.toString());
        }
        catch (e) {
            console.error("Error parsing message:", e);
            return null;
        }
    }
}
exports.TwilioWebSocket = TwilioWebSocket;
