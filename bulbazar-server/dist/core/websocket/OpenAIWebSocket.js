"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIWebSocket = void 0;
const rxjs_1 = require("rxjs");
const ws_1 = require("ws");
const env_1 = require("../../config/env");
const OpenAIMessageType_1 = require("../openai/OpenAIMessageType");
const ConfigFile_1 = require("../../config/ConfigFile");
class OpenAIWebSocket {
    constructor(settings, callbacks) {
        this.settings = settings;
        this.WS_URL = 'wss://api.openai.com/v1/realtime';
        this.REALTIME_MODEL = 'gpt-realtime';
        this.speakingState$ = new rxjs_1.BehaviorSubject('neither_speaking');
        this.callbacks = callbacks;
        this.truncationParams = {
            lastAssistantItem: '',
            responseStartTimestamp: 0,
            latestMediaTimestamp: 0
        };
        this.connect();
    }
    appendAudio(payload) {
        this.sendData({
            type: OpenAIMessageType_1.OpenAIMessageType.AUDIO_BUFFER_APPEND,
            audio: payload
        });
    }
    sendMessageNoContext(message) {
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
    sendMessageWithContext(message) {
        this.sendData({
            type: 'response.create',
            response: {
                modalities: ["text", "audio"],
                instructions: message
            }
        });
    }
    onCurrentSpeakerChange() {
        return this.speakingState$.asObservable();
    }
    createTruncationRequest(truncationParams) {
        this.sendData({
            type: OpenAIMessageType_1.OpenAIMessageType.TRUNCATION,
            item_id: truncationParams.item_id,
            content_index: truncationParams.content_index,
            audio_end_ms: truncationParams.audio_end_ms
        });
    }
    connect() {
        this.socket = new ws_1.WebSocket(`${this.WS_URL}?model=${this.REALTIME_MODEL}`, {
            headers: {
                Authorization: `Bearer ${env_1.env.OPENAI_API_KEY}`,
                "OpenAI-Beta": "realtime=v1",
            },
        });
        this.socket.on("open", () => {
            this.initSession();
            setTimeout(() => {
                this.callbacks.onConnected?.(this);
            }, 100);
        });
        this.socket.on("message", (raw) => {
            try {
                const data = JSON.parse(raw.toString());
                this.handleMessage(data);
            }
            catch (err) {
                console.error("Failed to parse WebSocket message:", err);
            }
        });
        this.socket.on("error", (err) => {
            console.error("WebSocket error", err);
        });
        this.socket.on("close", (code, reason) => {
            this.callbacks.onClose?.(reason);
        });
    }
    handleMessage(event) {
        const type = event.type;
        // console.log('MESSAGE RECEIVED', JSON.stringify(event));
        switch (type) {
            case OpenAIMessageType_1.OpenAIMessageType.SPEECH_STARTED:
                // console.log('SPEECH STARTED RECEIVED');
                this.speakingState$.next('user_speaking');
                this.callbacks.onSpeechStarted?.();
                break;
            case OpenAIMessageType_1.OpenAIMessageType.SPEECH_STOPPED:
                // console.log('SPEECH STOPPED RECEIVED');
                if (this.speakingState$.getValue() === 'user_speaking') {
                    this.speakingState$.next('neither_speaking');
                }
                break;
            case OpenAIMessageType_1.OpenAIMessageType.AUDIO_DELTA:
                // console.log('AUDIO DELTA RECEIVED');
                this.speakingState$.next('assistant_speaking');
                this.callbacks.onAudioReceived?.(event);
                break;
            case OpenAIMessageType_1.OpenAIMessageType.OUTPUT_ITEM_DONE:
                const { item } = event;
                if (item.type === 'function_call') {
                    let args = this.getEventArgs(item.arguments);
                    this.callbacks.onToolCalled?.(item.name, args);
                }
                break;
            case OpenAIMessageType_1.OpenAIMessageType.AUDIO_TRANSCRIPTION_DONE:
                const audioTranscriptionDoneEvent = event;
                const userTranscriptionMessage = {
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
            case OpenAIMessageType_1.OpenAIMessageType.TRANSCRIPTION_DONE:
                const transcriptionDoneEvent = event;
                const transcriptionMessage = {
                    owner: 'assistant',
                    content: transcriptionDoneEvent.transcript,
                    timestamp: Date.now()
                };
                this.callbacks.onTranscriptionReceived?.(transcriptionMessage);
                break;
            case OpenAIMessageType_1.OpenAIMessageType.DONE:
                const usage = { usage: { input_tokens: event.response?.usage?.input_tokens, output_tokens: event.response?.usage?.output_tokens } };
                // calculate how long the response is in s
                const audioBufferDelay = Math.ceil((event.response?.usage?.output_token_details?.audio_tokens || 3) / 20) * 1000;
                // console.log('DONE RECEIVED');
                if (this.speakingState$.getValue() === 'assistant_speaking') {
                    setTimeout(() => {
                        this.speakingState$.next('neither_speaking');
                    }, audioBufferDelay);
                }
                this.callbacks.onResponseDone?.(usage);
                break;
            case OpenAIMessageType_1.OpenAIMessageType.ERROR:
                console.error(event);
                break;
        }
    }
    getEventArgs(argumentsString) {
        try {
            return JSON.parse(argumentsString) || [];
        }
        catch {
            return JSON.stringify({
                error: "Invalid JSON arguments for function call.",
            });
        }
    }
    close(reason) {
        const closeConnection = () => {
            if (this.socket && this.socket.readyState !== ws_1.WebSocket.CLOSED) {
                this.socket.close(1000, "Client requested close");
            }
            this.socket = undefined;
        };
        closeConnection();
    }
    initSession() {
        // console.log('instructions are:', this.settings.instructions);
        const request = {
            type: "session.update",
            session: {
                instructions: this.settings.instructions,
                // modalities: ["text", "audio"],
                speed: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_SPEED,
                // input_audio_noise_reduction: {
                //     type: "near_field"
                // },
                turn_detection: {
                    type: "server_vad",
                    threshold: 0.7,
                    prefix_padding_ms: 500,
                    silence_duration_ms: 500,
                },
                voice: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_VOICE,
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
                temperature: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_TEMPERATURE,
            }
        };
        this.sendData(request);
    }
    sendData(object) {
        if (!this.socket || this.socket.readyState !== ws_1.WebSocket.OPEN) {
            // console.debug("Attempted to send data to a closed OpenAI socket.", this.socket?.readyState);
            return;
        }
        this.socket.send(JSON.stringify(object));
    }
    getTruncationParams() {
        return this.truncationParams;
    }
    setTruncationParams(truncationParams) {
        this.truncationParams = truncationParams;
    }
    getModel() {
        return this.REALTIME_MODEL;
    }
}
exports.OpenAIWebSocket = OpenAIWebSocket;
