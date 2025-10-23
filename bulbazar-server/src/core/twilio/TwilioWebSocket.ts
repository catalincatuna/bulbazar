import {WebSocket} from "ws";
import {TwilioWebSocketCallbacks} from "./TwilioWebSocketCallbacks";
import {TwilioWebSocketStartParams} from "./TwilioWebSocketStartParams";
import { twilioClient } from "./TwilioClient";
import { TwimlTemplateService } from "../../services/TwimlTemplateService";

export class TwilioWebSocket {

    socket: WebSocket;
    callbacks: TwilioWebSocketCallbacks;
    streamSid?: string;
    callSid?: string;
    redirected?: boolean;


    constructor(socket: WebSocket, callbacks: TwilioWebSocketCallbacks) {
        this.socket = socket;
        this.callbacks = callbacks;
        this.redirected = false;
        this.socket.on("message", (data) => this.handleMessage(data));
        this.socket.on("error", socket.close);
        this.socket.on("close", () => {callbacks.onClose?.()});
    }

    close() {
        if (this.socket && this.socket.readyState !== WebSocket.CLOSED) {
            this.socket.close(1000, "Client requested close");
        }
    }

    mark() {
        this.sendJSONData({
            event: "mark",
        })
    }

    clear() {
        this.sendJSONData({
            event: "clear",
            streamSid: this.streamSid,
        });
    }

    sendAudioData(payload: string) {
        this.sendJSONData({
            event: "media",
            streamSid: this.streamSid,
            media: {payload: payload},
        });
    }

    private sendJSONData(data: any) {
        this.socket.send(JSON.stringify(data));
    }

    private handleMessage(data: any) {
        const msg = this.parseMessage(data);
        if (!msg) return;
        switch (msg.event) {
            case "start":
                console.log("twilio start received", msg)
                const params = msg.start as TwilioWebSocketStartParams;
                // console.log("Twilio start event received", params);
                const toNumber = params.customParameters?.toNumber;
                const fromNumber = params?.customParameters?.fromNumber;
                this.streamSid = params.streamSid;
                this.callSid = params.callSid;
    
                this.callbacks.onStart?.(
                    {
                        sessionId: params.callSid,
                        fromNumber: fromNumber,
                        toNumber: toNumber
                    }
                );
                break;
            case "media": // received around every 20ms
                this.callbacks.onMedia?.(msg.media);
                break;
            case "close":
            case "stop":
                this.callbacks.onClose?.();
                break;
            case "connected":
                console.log('Twilio socket connected');
                break;
            default:
                console.log('Twilio unknown message received:', msg.event);
        }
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