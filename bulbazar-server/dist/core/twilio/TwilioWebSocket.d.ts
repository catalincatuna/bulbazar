import { WebSocket } from "ws";
import { TwilioWebSocketCallbacks } from "./TwilioWebSocketCallbacks";
export declare class TwilioWebSocket {
    socket: WebSocket;
    callbacks: TwilioWebSocketCallbacks;
    streamSid?: string;
    callSid?: string;
    redirected?: boolean;
    constructor(socket: WebSocket, callbacks: TwilioWebSocketCallbacks);
    close(): void;
    mark(): void;
    clear(): void;
    sendAudioData(payload: string): void;
    private sendJSONData;
    private handleMessage;
    private parseMessage;
}
