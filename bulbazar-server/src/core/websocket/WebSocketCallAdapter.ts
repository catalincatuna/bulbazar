import {AssistantMessage, CallAdapterInterface, CallError, CallState, GENERAL_PROMPTS, LanguageCode, LanguagesByCode, SpeakingState, UserMessage} from '@bulbazar/libs';
import {BehaviorSubject, filter, map, Observable, Subject, Subscription} from 'rxjs';
import { OpenAIWebSocket } from "./OpenAIWebSocket";
import { TwilioWebSocket } from "../../core/twilio/TwilioWebSocket";
import {TwilioWebSocketCallbacks} from "../../core/twilio/TwilioWebSocketCallbacks";
import { TwilioConnectionParams } from "../twilio/TwilioConnectionParams";
import { OpenAICallSettings } from "../openai/OpenAICallSettings";
import { OpenAIWebSocketCallbacks, TerminateReason } from '../openai/OpenAIWebSocketCallbacks';
import { OpenAIDeltaMessageResponse } from '../openai/OpenAIMessageResponse';
import { LiveSessionTranscribeMessage } from '../../models/entities/LiveSessionTranscribeMessage';
import { OpenAIResponseDoneEvent } from '../openai/OpenAIResponseDoneEvent';
import {WebSocket} from "ws";
import * as fs from 'fs';
import * as path from 'path';
import {TwilioSound} from "../twilio/TwilioSound";
import {TwilioSoundPlayer} from "../twilio/TwilioSoundPlayer";
import {AudioConverter} from "../audio/AudioConverter";

export default class WebSocketCallAdapter implements CallAdapterInterface {

    twilioSocket!: TwilioWebSocket;
    openAIWebSocket?: OpenAIWebSocket;
    voipSocket!: WebSocket;
    private readonly callState$ = new BehaviorSubject<CallState>('starting'); // websocket call starts automatically
    private readonly openaiCallState$ = new BehaviorSubject<CallState>('ready');
    private readonly connectedEvent$ = new Subject<TwilioConnectionParams>();
    private readonly twilioState$ = new BehaviorSubject<{state: CallState, params: TwilioConnectionParams}>({state: 'ready', params: {sessionId: '', fromNumber: '', toNumber: ''}});
    private readonly speakingState$ = new BehaviorSubject<SpeakingState>('neither_speaking');
    private readonly assistantMsg$ = new Subject<AssistantMessage>();
    private readonly userMsg$ = new Subject<UserMessage>();
    private readonly error$ = new Subject<CallError>();
    private readonly toolCalled$ = new Subject<{tool: string, args: any}>();
    private readonly responseDone$ = new Subject<{event: OpenAIResponseDoneEvent, model: string}>();
    private readonly muteState$ = new BehaviorSubject<boolean>(false);
    private readonly subscriptions: Subscription[] = [];

    private openAICallSettings?: OpenAICallSettings;
    private readonly START_DELAY_MS = 1500; // 1.5 seconds delay
    private isStartDelayActive = false;
    private openAISettingsResolver?: (settings: OpenAICallSettings) => void;
    private mediaQueue: any[] = [];
    private saveIndividualChunks: boolean = false; // Set to true if you want individual MP3 files per chunk
    private saveCallAsWav: boolean = false; // Set to true if you want individual MP3 files per chunk

    constructor(voipSocket: WebSocket) {
        this.voipSocket = voipSocket;
        this.isStartDelayActive = true;
        
        // Create a Promise that resolves when OpenAICallSettings is set
        // this.openAISettingsPromise = new Promise<OpenAICallSettings>((resolve) => {
        //     this.openAISettingsResolver = resolve;
        //     // If settings are already available, resolve immediately
        //     if (this.openAICallSettings) {
        //         resolve(this.openAICallSettings);
        //     }
        // });
        this.twilioSocket = this.initTwilioWebSocket();

        const s1 = this.openAIWebSocket?.onCurrentSpeakerChange().subscribe((state) => {
            this.speakingState$.next(state);
        });
        this.subscriptions.push(s1 as Subscription);
    }

    onVoIPConnected(): Observable<TwilioConnectionParams> {
        return this.connectedEvent$.asObservable();
    }

    async startCall(): Promise<void> {
        if (!this.openAICallSettings) {
            throw new Error('OpenAI Settings must be set before starting the call');
        }
        this.openAIWebSocket = await this.createOpenAIWebSocket();

    }

    setOpenAICallSettings(settings: OpenAICallSettings): void {
        this.openAICallSettings = settings;
        if (this.openAISettingsResolver) {
            this.openAISettingsResolver(settings);
        }
    }

    endCall(reason?: string): void {
        // Close OpenAI WebSocket if it exists
        if (this.openAIWebSocket) {
            this.openAIWebSocket.close(reason as TerminateReason);
            this.openAIWebSocket = undefined;
        }

        // Close Twilio WebSocket if it exists
        if (this.twilioSocket) {
            this.twilioSocket.close();
        }

        // Update states to ended
        this.openaiCallState$.next('ended');
        this.twilioState$.next({state: 'ended', params: {sessionId: '', fromNumber: '', toNumber: ''}});
        this.callState$.next('ended');
    }

    destroy(): void {
        // First end the call to close all connections
        this.endCall('destroyed');

        // Unsubscribe from all subscriptions
        this.subscriptions.forEach(subscription => subscription.unsubscribe());
        this.subscriptions.length = 0;

        // Complete all subjects to prevent memory leaks
        try { this.openaiCallState$.complete(); } catch { /* no-op */ }
        try { this.twilioState$.complete(); } catch { /* no-op */ }
        try { this.speakingState$.complete(); } catch { /* no-op */ }
        try { this.assistantMsg$.complete(); } catch { /* no-op */ }
        try { this.userMsg$.complete(); } catch { /* no-op */ }
        try { this.error$.complete(); } catch { /* no-op */ }
        try { this.toolCalled$.complete(); } catch { /* no-op */ }
        try { this.responseDone$.complete(); } catch { /* no-op */ }

        // Clear references
        this.openAIWebSocket = undefined;
        // Note: twilioSocket and voipSocket are marked as ! so we can't set them to undefined
        this.openAICallSettings = undefined;
        this.openAISettingsResolver = undefined;
    }

    private initTwilioWebSocket() {
        const twilioCallbacks: TwilioWebSocketCallbacks = {
            onStart: async (params: TwilioConnectionParams) => {
                console.log('TWILIO CALLBACK START');
                this.connectedEvent$.next(params);
            },
            
            onMedia: async (media) => {
                // If start delay is still active, don't process media yet
                if (this.isStartDelayActive) {
                    return;
                }

                if (this.saveCallAsWav) {
                  this.mediaQueue.push(media.payload);
                }
                // Optionally save individual chunks as separate enhanced WAV files
                if (this.saveIndividualChunks) {
                    try {
                        const sessionId = this.twilioSocket?.callSid || 'unknown-session';
                        const timestamp = Date.now();
                        const filename = `chunk-${sessionId}-${timestamp}`;
                        
                        await AudioConverter.convertUlawToEnhancedWav(media.payload, filename, {
                            sampleRate: 24000,
                            enableNoiseReduction: true,
                            enableUpsampling: true,
                            enableNormalization: true
                        });
                        console.log(`Individual enhanced media chunk saved: ${filename}.wav`);
                    } catch (error) {
                        console.error('Failed to save individual enhanced media chunk:', error);
                    }
                }
                
                if (!this.muteState$.getValue()) {
                    try {
                        // Convert μ-law to PCM16 24kHz for better OpenAI processing (in-memory)
                        const pcm16Base64 = await AudioConverter.convertUlawToPcm16Base64Fast(media.payload, 24000);
                        this.openAIWebSocket?.appendAudio(pcm16Base64);
                    } catch (error) {
                        console.error('FFmpeg conversion failed, trying simple conversion:', error);
                        try {
                            // Fallback to simple μ-law to PCM16 conversion
                            const pcm16Base64 = await AudioConverter.convertUlawToPcm16Base64Simple(media.payload, 24000);
                            this.openAIWebSocket?.appendAudio(pcm16Base64);
                        } catch (fallbackError) {
                            console.error('Both conversions failed, skipping this audio chunk:', fallbackError);
                            // Skip this audio chunk since OpenAI expects PCM16 format
                        }
                    }
                    // this.openAIWebSocket?.appendAudio(media.payload);
                }

            },
            onClose: async () => {
                this.openAIWebSocket?.close('call_ended_by_user');
                this.twilioState$.next({state: 'ended', params: {sessionId: '', fromNumber: '', toNumber: ''}});
                
                // Convert and save media queue to enhanced WAV files
                if (this.saveCallAsWav && this.mediaQueue.length > 0) {
                    try {
                        console.log(`Converting ${this.mediaQueue.length} media chunks to enhanced 24kHz WAV...`);
                        const sessionId = this.twilioSocket?.callSid || 'unknown-session';
                        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                        const filename = `call-${sessionId}-${timestamp}`;
                        
                        const wavPath = await AudioConverter.convertUlawChunksToEnhancedWav(this.mediaQueue, filename, {
                            sampleRate: 24000,
                            enableNoiseReduction: true,
                            enableUpsampling: true,
                            enableNormalization: true
                        });
                        const relativePath = AudioConverter.getRelativePath(wavPath);
                        
                        console.log(`Enhanced media saved as 24kHz WAV: ${relativePath}`);
                    } catch (error) {
                        console.error('Failed to convert media to enhanced WAV:', error);
                    }
                    this.mediaQueue = [];
                }
                
            }
        };
        return new TwilioWebSocket(this.voipSocket as any, twilioCallbacks);
    }


    private async createOpenAIWebSocket() {
        const callbacks: OpenAIWebSocketCallbacks = {
            onConnected: (socket: OpenAIWebSocket) => {
                this.openaiCallState$.next('started');
                this.callState$.next('started');
                console.log('Open AI connected');

                this.stopAudio();

                setTimeout(() => {
                    this.isStartDelayActive = false;
                }, this.START_DELAY_MS);
        
                let language = LanguagesByCode[this.openAICallSettings?.language as LanguageCode]?.englishName || 'English';

                const customStartMessage = GENERAL_PROMPTS.CUSTOM_START_MESSAGE.replace('{language}', language);
                socket.sendMessageWithContext(customStartMessage);
            },
            // onSpeechStarted: this.handleSpeechTruncation.bind(this),
            onToolCalled: (tool: string, args: any) => {
                this.toolCalled$.next({tool, args});
            },

            onClose: (reason: TerminateReason) => {
                console.log('OpenAI socket closed');
                this.openAIWebSocket?.close(reason);
                // Get debounce time from agent reaction
                const debounce = 0;//this.endCallAgentReaction(reason);
                
                // Close Twilio socket after debounce
                if (debounce === 0) {
                    this.twilioSocket.close();
                } else {
                    setTimeout(() => {
                        this.twilioSocket.close();
                    }, debounce);
                }
            },
            onAudioReceived: (response: OpenAIDeltaMessageResponse) => {

                // const params = this.openAIWebSocket?.getTruncationParams();
                // if (params && params.responseStartTimestamp === undefined) {
                //     this.openAIWebSocket?.setTruncationParams({
                //         ...params,
                //         responseStartTimestamp: params.latestMediaTimestamp || 0,
                //         lastAssistantItem: response.item_id || ''
                //     });
                // }

                this.twilioSocket.sendAudioData(response.delta);
                this.twilioSocket.mark();
            },
            onTranscriptionReceived: (response: LiveSessionTranscribeMessage) => {
                // Add to local buffer for batch saving
                if(response.owner === 'assistant') {
                    this.assistantMsg$.next({text: response.content, ts: response.timestamp});
                } else {
                    this.userMsg$.next({text: response.content, ts: response.timestamp});
                }
            },
            onResponseDone: async (event: OpenAIResponseDoneEvent) => {
                this.responseDone$.next({event: event, model: this.openAIWebSocket?.getModel() || ''});
            }
        };
        if (!this.openAICallSettings) {
            throw new Error('OpenAI call settings are required to create OpenAI WebSocket');
        }
        return new OpenAIWebSocket(this.openAICallSettings, callbacks);
    }

    onCallStarted(): Observable<void> {
        return this.callState$.asObservable().pipe(filter(state => state === 'started'), map(x => {}));
    }
    onCallEnded(): Observable<void> {
        return this.callState$.asObservable().pipe(filter(state => state === 'ended'), map(x => {}));
    }

    onCurrentSpeakerChange(): Observable<SpeakingState> {
        return this.speakingState$.asObservable();
    }
    onToolCalled(): Observable<{tool: string, args: any}> {
        return this.toolCalled$.asObservable();
    }
    onAssistantMessage(): Observable<AssistantMessage> {
        return this.assistantMsg$.asObservable();
    }
    onUserMessage(): Observable<UserMessage> {
        return this.userMsg$.asObservable();
    }
    onError(): Observable<CallError> {
        return this.error$.asObservable();
    }
    // onTwilioStateChange(): Observable<{state: CallState, params: TwilioConnectionParams}> {
    //     return this.twilioState$.asObservable();
    // }
    onResponseDone(): Observable<{event: OpenAIResponseDoneEvent, model: string}> {
        return this.responseDone$.asObservable();
    }


    private handleSpeechTruncation(){
        const truncationParams = this.openAIWebSocket?.getTruncationParams();

        // Only clear if there's an ongoing AI response
        if (!truncationParams?.lastAssistantItem || truncationParams?.responseStartTimestamp === undefined) {
            console.log('No ongoing AI response - skipping clear');
            return;
        }

        console.log('User interrupted AI response - clearing audio buffer');

        // Clear the Twilio audio buffer
        if (this.twilioSocket && this.twilioSocket.streamSid) {
            this.twilioSocket.clear();
        }

        // Reset truncation parameters
        this.openAIWebSocket?.setTruncationParams({
            lastAssistantItem: undefined,
            responseStartTimestamp: undefined,
            latestMediaTimestamp: 0
        });
    }

    getSpeakingState(): SpeakingState {
        return this.speakingState$.getValue();
    }

    getStatus(): CallState {
        return this.callState$.getValue();
    }

    isMuted(): boolean {
        return this.muteState$.getValue();
    }

    mute(): void {
        this.muteState$.next(true);
    }

    unmute(): void {
        this.muteState$.next(false);
    }

    async playAudio(sound: TwilioSound, opts?: { interrupt?: boolean }): Promise<void> {
        await TwilioSoundPlayer.play(this.twilioSocket, sound, opts);
    }

    stopAudio(): void {
        TwilioSoundPlayer.stop(this.twilioSocket.streamSid!);
    }

    onCallStatusChange(): Observable<CallState> {
        return this.callState$.asObservable();
    }

    sendCustomMessageNoContext(text: string): void {
    }

    sendCustomMessageWithContext(text: string): void {
    }

    /**
     * Enable or disable saving individual media chunks as separate enhanced WAV files
     * @param enabled - Whether to save individual chunks
     */
    setSaveIndividualChunks(enabled: boolean): void {
        this.saveIndividualChunks = enabled;
    }

    /**
     * Enable or disable saving call audio as enhanced WAV files
     * @param enabled - Whether to save call audio
     */
    setSaveCallAsWav(enabled: boolean): void {
        this.saveCallAsWav = enabled;
    }
}