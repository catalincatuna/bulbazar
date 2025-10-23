import {WebSocket} from "ws";

export class WebSocketWrapper {

    socket: WebSocket;
    listeners: Record<string, (obj?: any) => void> = {};

    constructor(socket: WebSocket) {
        this.socket = socket;
        this.socket.on('message', (data: any) => this.handleMessage(data));
    }

    on(event: string, callback: () => void) {
        this.listeners[event] = callback;
    }

    isOpen() {
        return this.socket.readyState === WebSocket.OPEN;
    }

    send(data: any) {
        this.socket.send(data);
    }

    private handleMessage(data: any) {
        const msg = this.parseMessage(data);
        if (!msg) return;
        const eventType = msg.event;
        this.listeners[eventType]?.(msg.media?.payload);
    }

    private parseMessage(data: any) {
        try {
            return JSON.parse(data.toString());
        } catch (e) {
            console.error("Error parsing message:", e);
            return null;
        }
    }

}