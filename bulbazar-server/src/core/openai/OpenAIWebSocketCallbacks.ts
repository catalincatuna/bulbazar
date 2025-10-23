import {OpenAIWebSocket} from "../websocket/OpenAIWebSocket";
import {OpenAIResponseDoneEvent} from "./OpenAIResponseDoneEvent";
import {OpenAIDeltaMessageResponse} from "./OpenAIMessageResponse";
import {OpenAIToolFunctionType} from "../../models/calls/OpenAIToolFunctionType";


export type TerminateReason = 'idle_timeout' | 'no_user_response' | 'call_ended_by_user' | 'time_limit_reached' | 'cleanup' | 'farewell_detected' | 'openai_eror';


export interface OpenAIWebSocketCallbacks {
    onConnected?: (socket: OpenAIWebSocket) => void;
    onSpeechStarted?: () => void;
    onClose?: (reason: TerminateReason) => void;
    onToolCalled?: (tool: OpenAIToolFunctionType, args: any[]) => void;
    onAudioReceived?: (message: OpenAIDeltaMessageResponse) => void;
    onTranscriptionReceived?: (message: any) => void;
    onResponseDone?: (event: OpenAIResponseDoneEvent) => void;
}