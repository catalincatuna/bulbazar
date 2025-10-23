import { WebSocket } from "ws";
export declare class WebSocketWrapper {
    socket: WebSocket;
    listeners: Record<string, (obj?: any) => void>;
    constructor(socket: WebSocket);
    on(event: string, callback: () => void): void;
    isOpen(): boolean;
    send(data: any): void;
    private handleMessage;
    private parseMessage;
}
