import { Observable } from 'rxjs';
import { OpenAICallSettings } from "../openai/OpenAICallSettings";
import { OpenAIWebSocketCallbacks } from "../openai/OpenAIWebSocketCallbacks";
import { OpenAITruncationParams } from "../openai/OpenAITruncationTypes";
import { SpeakingState } from "@bulbazar/libs";
import { TerminateReason } from "../openai/OpenAIWebSocketCallbacks";
export declare class OpenAIWebSocket {
    private settings;
    private readonly WS_URL;
    private readonly REALTIME_MODEL;
    private socket?;
    private callbacks;
    private truncationParams;
    private speakingState$;
    constructor(settings: OpenAICallSettings, callbacks: OpenAIWebSocketCallbacks);
    appendAudio(payload: any): void;
    sendMessageNoContext(message: string): void;
    sendMessageWithContext(message: string): void;
    onCurrentSpeakerChange(): Observable<SpeakingState>;
    createTruncationRequest(truncationParams: {
        item_id: string;
        content_index: number;
        audio_end_ms: number;
    }): void;
    private connect;
    handleMessage(event: any): void;
    private getEventArgs;
    close(reason: TerminateReason): void;
    private initSession;
    private sendData;
    getTruncationParams(): OpenAITruncationParams;
    setTruncationParams(truncationParams: OpenAITruncationParams): void;
    getModel(): string;
}
