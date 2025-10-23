import { TwilioEventType } from "./TwilioEventType";
import { WebSocket } from "ws";
export declare class TwilioWebSocket {
    socket: WebSocket;
    listeners: Record<string, (obj?: any) => void>;
    constructor(socket: WebSocket);
    on(event: TwilioEventType, callback: () => void): void;
    isOpen(): boolean;
    send(data: any): void;
    private handleMessage;
    private parseMessage;
}
