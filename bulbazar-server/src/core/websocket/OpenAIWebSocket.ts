import { BehaviorSubject, Observable } from 'rxjs';
import {WebSocket} from "ws";
import {env} from "../../config/env";
import {OpenAICallSettings} from "../openai/OpenAICallSettings";
import {OpenAIMessageType} from "../openai/OpenAIMessageType";
import {OpenAIWebSocketCallbacks} from "../openai/OpenAIWebSocketCallbacks";
import {OpenAIResponseDoneEvent} from "../openai/OpenAIResponseDoneEvent";
import {OpenAIAudioTranscript, OpenAIDeltaMessageResponse, OpenAITranscriptionDoneEvent} from "../openai/OpenAIMessageResponse";
import {OpenAIToolFunctionType} from "../../models/calls/OpenAIToolFunctionType";
import { OpenAITruncationParams } from "../openai/OpenAITruncationTypes";
import { LiveSessionTranscribeMessage } from "../../models/entities/LiveSessionTranscribeMessage";
import { ConfigFile } from "../../config/ConfigFile";
import { SpeakingState } from "@bulbazar/libs";
import { TerminateReason } from "../openai/OpenAIWebSocketCallbacks";
import { OpenAICriticalErrorTypes } from "../openai/OpenAIErrorTypes";


export class OpenAIWebSocket {

    private readonly WS_URL = 'wss://api.openai.com/v1/realtime';
    private readonly REALTIME_MODEL = 'gpt-realtime';
    // private readonly REALTIME_MODEL = 'gpt-realtime-2025-08-28';
    // private readonly REALTIME_MODEL = 'gpt-4o-mini-realtime-preview-2024-12-17';

    private socket?: WebSocket;
    private callbacks: OpenAIWebSocketCallbacks;
    private truncationParams: OpenAITruncationParams;
    private speakingState$: BehaviorSubject<SpeakingState> = new BehaviorSubject<SpeakingState>('neither_speaking');


    constructor(private settings: OpenAICallSettings, callbacks: OpenAIWebSocketCallbacks) {
        this.callbacks = callbacks;
        this.truncationParams = {
            lastAssistantItem: '',
            responseStartTimestamp: 0,
            latestMediaTimestamp: 0
        };
        this.connect();
    }

    appendAudio(payload: any) {
        this.sendData({
            type: OpenAIMessageType.AUDIO_BUFFER_APPEND,
            audio: payload
        });
    }

    public sendMessageNoContext(message: string) {
        this.sendData({
            type: 'response.create',
            response: {
                input: [],
                instructions: message,
                modalities: ["text", "audio"]
            }
        });

        console.log('sent message no context', message);
    }

    public sendMessageWithContext(message: string) {

        
        this.sendData({
            type: 'response.create',
            response: {
               modalities: ["text", "audio"],
               instructions: message
            }
        });
   

   
    }

    onCurrentSpeakerChange(): Observable<SpeakingState> {
        return this.speakingState$.asObservable();
    }


    createTruncationRequest(truncationParams: {item_id: string, content_index: number, audio_end_ms: number}){
        this.sendData({
            type: OpenAIMessageType.TRUNCATION,
            item_id: truncationParams.item_id,
            content_index: truncationParams.content_index,
            audio_end_ms: truncationParams.audio_end_ms
        });
    }

    private connect(): void {
            this.socket = new WebSocket(`${this.WS_URL}?model=${this.REALTIME_MODEL}`, {
                headers: {
                    Authorization: `Bearer ${env.OPENAI_API_KEY}`,
                    "OpenAI-Beta": "realtime=v1",
                },
            });

            this.socket.on("open", () => {
                this.initSession();
                setTimeout(() => {
                    this.callbacks.onConnected?.(this);
                }, 100);

            });

            this.socket.on("message", (raw: any) => {
                try {
                    const data = JSON.parse(raw.toString());
                    this.handleMessage(data);
                } catch (err) {
                    console.error("Failed to parse WebSocket message:", err);
                }
            });

            this.socket.on("error", (err) => {
                console.error("WebSocket error", err);
            });

            this.socket.on("close", (code, reason) => {
                this.callbacks.onClose?.(reason as unknown as TerminateReason);
            });
    }

    handleMessage(event: any) {
        const type: OpenAIMessageType = event.type as OpenAIMessageType;
        // console.log('MESSAGE RECEIVED', JSON.stringify(event));
        switch (type) {
            case OpenAIMessageType.SPEECH_STARTED:
                // console.log('SPEECH STARTED RECEIVED');
                this.speakingState$.next('user_speaking');
                this.callbacks.onSpeechStarted?.();
                break;

            case OpenAIMessageType.SPEECH_STOPPED:
                // console.log('SPEECH STOPPED RECEIVED');
                if(this.speakingState$.getValue() === 'user_speaking') {
                    this.speakingState$.next('neither_speaking');
                }
                break;

            case OpenAIMessageType.AUDIO_DELTA:
                // console.log('AUDIO DELTA RECEIVED');
                this.speakingState$.next('assistant_speaking');
                this.callbacks.onAudioReceived?.(event as OpenAIDeltaMessageResponse);
                break;

            case OpenAIMessageType.OUTPUT_ITEM_DONE:
                const {item} = event;
                if (item.type === 'function_call') {
                    let args = this.getEventArgs(item.arguments);
                    this.callbacks.onToolCalled?.(item.name as OpenAIToolFunctionType, args);
                }
                break;

            case OpenAIMessageType.AUDIO_TRANSCRIPTION_DONE:
                const audioTranscriptionDoneEvent = event as OpenAIAudioTranscript;
                const userTranscriptionMessage: LiveSessionTranscribeMessage = {
                    owner: 'user',
                    content: audioTranscriptionDoneEvent.transcript,
                    timestamp: Date.now()
                };
                this.callbacks.onTranscriptionReceived?.(userTranscriptionMessage);
                break;
            // case OpenAIMessageType.TRANSCRIPTION_DELTA:
            //     console.log('TRANSCRIPTION DELTA RECEIVED', event);
            //     this.callbacks.onTranscriptionReceived?.(event as LiveSessionTranscribeMessage);
            //     break;

            case OpenAIMessageType.TRANSCRIPTION_DONE:
                const transcriptionDoneEvent = event as OpenAITranscriptionDoneEvent;
                const transcriptionMessage: LiveSessionTranscribeMessage = {
                    owner: 'assistant',
                    content: transcriptionDoneEvent.transcript,
                    timestamp: Date.now()
                };
                this.callbacks.onTranscriptionReceived?.(transcriptionMessage);
                break;

            case OpenAIMessageType.DONE:
                const usage: OpenAIResponseDoneEvent = {usage: {input_tokens: event.response?.usage?.input_tokens, output_tokens: event.response?.usage?.output_tokens}};
                // calculate how long the response is in s
                const audioBufferDelay = Math.ceil((event.response?.usage?.output_token_details?.audio_tokens || 3) / 20)  * 1000;
                // console.log('DONE RECEIVED');
                if(this.speakingState$.getValue() === 'assistant_speaking') {
                    setTimeout(() => {
                    this.speakingState$.next('neither_speaking');
                    }, audioBufferDelay);
                }
                this.callbacks.onResponseDone?.(usage);
                break;

            case OpenAIMessageType.ERROR:
                if((Object.values(OpenAICriticalErrorTypes) as string[]).includes(event.error.type)) {

                    this.close('openai_eror');
                }
                console.error(event.error  || 'openai error');
                break;

        }
    }

    private getEventArgs(argumentsString: string) {
        try {
            return JSON.parse(argumentsString) || [];
        } catch {
            return JSON.stringify({
                error: "Invalid JSON arguments for function call.",
            });
        }
    }

    close(reason: TerminateReason) {
        const closeConnection = () => {
            if (this.socket && this.socket.readyState !== WebSocket.CLOSED) {
                this.socket.close(1000, "Client requested close");
            }
            this.socket = undefined;
        }

        closeConnection();
    }



    private initSession(): void {
        // console.log('instructions are:', this.settings.instructions);
        const request = {
            type: "session.update",
            session: {
                instructions: this.settings.instructions,
                // modalities: ["text", "audio"],
                speed: ConfigFile.OPENAI_DEFAULT_SPEED,
                // input_audio_noise_reduction: {
                //     type: "near_field"
                // },
                turn_detection: {
                    type: "server_vad",
                    threshold: 0.7,
                    prefix_padding_ms: 500,
                    silence_duration_ms: 500,
    
                },
                voice: ConfigFile.OPENAI_DEFAULT_VOICE,
                // input_audio_transcription: null,
                input_audio_transcription: {
                    model: 'gpt-4o-transcribe',
                    prompt: "Expect a conversation about a booking or airbnb accommodation. You talk with the guest",
                    // language: ConfigFile.OPENAI_DEFAULT_LANGUAGE
                },
                // input_audio_format: "g711_ulaw",
                input_audio_format: "pcm16",
                output_audio_format: "g711_ulaw",
                tools: this.settings.tools,
                tool_choice: "auto",
                temperature: ConfigFile.OPENAI_DEFAULT_TEMPERATURE,
            }
        };
        this.sendData(request);
    }


    private sendData(object: any) {
        if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
            // console.debug("Attempted to send data to a closed OpenAI socket.", this.socket?.readyState);
            return;
        }
        this.socket.send(JSON.stringify(object));
    }

    public getTruncationParams(): OpenAITruncationParams {
        return this.truncationParams;
    }

    public setTruncationParams(truncationParams: OpenAITruncationParams) {
        this.truncationParams = truncationParams;
    }


    public getModel(): string {
        return this.REALTIME_MODEL;
    }
}
