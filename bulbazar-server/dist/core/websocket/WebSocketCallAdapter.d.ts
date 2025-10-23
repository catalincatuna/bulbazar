import { AssistantMessage, CallAdapterInterface, CallError, CallState, SpeakingState, UserMessage } from '@bulbazar/libs';
import { Observable } from 'rxjs';
import { OpenAIWebSocket } from "./OpenAIWebSocket";
import { TwilioWebSocket } from "../../core/twilio/TwilioWebSocket";
import { TwilioConnectionParams } from "../twilio/TwilioConnectionParams";
import { OpenAICallSettings } from "../openai/OpenAICallSettings";
import { OpenAIResponseDoneEvent } from '../openai/OpenAIResponseDoneEvent';
import { WebSocket } from "ws";
import { TwilioSound } from "../twilio/TwilioSound";
export default class WebSocketCallAdapter implements CallAdapterInterface {
    twilioSocket: TwilioWebSocket;
    openAIWebSocket?: OpenAIWebSocket;
    voipSocket: WebSocket;
    private readonly callState$;
    private readonly openaiCallState$;
    private readonly connectedEvent$;
    private readonly twilioState$;
    private readonly speakingState$;
    private readonly assistantMsg$;
    private readonly userMsg$;
    private readonly error$;
    private readonly toolCalled$;
    private readonly responseDone$;
    private readonly muteState$;
    private readonly subscriptions;
    private openAICallSettings?;
    private readonly START_DELAY_MS;
    private isStartDelayActive;
    private openAISettingsResolver?;
    private mediaQueue;
    private saveIndividualChunks;
    private saveCallAsWav;
    constructor(voipSocket: WebSocket);
    onVoIPConnected(): Observable<TwilioConnectionParams>;
    startCall(): Promise<void>;
    setOpenAICallSettings(settings: OpenAICallSettings): void;
    endCall(reason?: string): void;
    destroy(): void;
    private initTwilioWebSocket;
    private createOpenAIWebSocket;
    onCallStarted(): Observable<void>;
    onCallEnded(): Observable<void>;
    onCurrentSpeakerChange(): Observable<SpeakingState>;
    onToolCalled(): Observable<{
        tool: string;
        args: any;
    }>;
    onAssistantMessage(): Observable<AssistantMessage>;
    onUserMessage(): Observable<UserMessage>;
    onError(): Observable<CallError>;
    onResponseDone(): Observable<{
        event: OpenAIResponseDoneEvent;
        model: string;
    }>;
    private handleSpeechTruncation;
    getSpeakingState(): SpeakingState;
    getStatus(): CallState;
    isMuted(): boolean;
    mute(): void;
    unmute(): void;
    playAudio(sound: TwilioSound, opts?: {
        interrupt?: boolean;
    }): Promise<void>;
    stopAudio(): void;
    onCallStatusChange(): Observable<CallState>;
    sendCustomMessageNoContext(text: string): void;
    sendCustomMessageWithContext(text: string): void;
    /**
     * Enable or disable saving individual media chunks as separate enhanced WAV files
     * @param enabled - Whether to save individual chunks
     */
    setSaveIndividualChunks(enabled: boolean): void;
    /**
     * Enable or disable saving call audio as enhanced WAV files
     * @param enabled - Whether to save call audio
     */
    setSaveCallAsWav(enabled: boolean): void;
}
