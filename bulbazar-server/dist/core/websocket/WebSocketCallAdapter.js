"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const libs_1 = require("@bulbazar/libs");
const rxjs_1 = require("rxjs");
const OpenAIWebSocket_1 = require("./OpenAIWebSocket");
const TwilioWebSocket_1 = require("../../core/twilio/TwilioWebSocket");
const TwilioSoundPlayer_1 = require("../twilio/TwilioSoundPlayer");
const AudioConverter_1 = require("../audio/AudioConverter");
class WebSocketCallAdapter {
    constructor(voipSocket) {
        this.callState$ = new rxjs_1.BehaviorSubject('starting'); // websocket call starts automatically
        this.openaiCallState$ = new rxjs_1.BehaviorSubject('ready');
        this.connectedEvent$ = new rxjs_1.Subject();
        this.twilioState$ = new rxjs_1.BehaviorSubject({ state: 'ready', params: { sessionId: '', fromNumber: '', toNumber: '' } });
        this.speakingState$ = new rxjs_1.BehaviorSubject('neither_speaking');
        this.assistantMsg$ = new rxjs_1.Subject();
        this.userMsg$ = new rxjs_1.Subject();
        this.error$ = new rxjs_1.Subject();
        this.toolCalled$ = new rxjs_1.Subject();
        this.responseDone$ = new rxjs_1.Subject();
        this.muteState$ = new rxjs_1.BehaviorSubject(false);
        this.subscriptions = [];
        this.START_DELAY_MS = 1500; // 1.5 seconds delay
        this.isStartDelayActive = false;
        this.mediaQueue = [];
        this.saveIndividualChunks = false; // Set to true if you want individual MP3 files per chunk
        this.saveCallAsWav = false; // Set to true if you want individual MP3 files per chunk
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
        this.subscriptions.push(s1);
    }
    onVoIPConnected() {
        return this.connectedEvent$.asObservable();
    }
    async startCall() {
        if (!this.openAICallSettings) {
            throw new Error('OpenAI Settings must be set before starting the call');
        }
        this.openAIWebSocket = await this.createOpenAIWebSocket();
    }
    setOpenAICallSettings(settings) {
        this.openAICallSettings = settings;
        if (this.openAISettingsResolver) {
            this.openAISettingsResolver(settings);
        }
    }
    endCall(reason) {
        // Close OpenAI WebSocket if it exists
        if (this.openAIWebSocket) {
            this.openAIWebSocket.close(reason);
            this.openAIWebSocket = undefined;
        }
        // Close Twilio WebSocket if it exists
        if (this.twilioSocket) {
            this.twilioSocket.close();
        }
        // Update states to ended
        this.openaiCallState$.next('ended');
        this.twilioState$.next({ state: 'ended', params: { sessionId: '', fromNumber: '', toNumber: '' } });
    }
    destroy() {
        // First end the call to close all connections
        this.endCall('destroyed');
        // Unsubscribe from all subscriptions
        this.subscriptions.forEach(subscription => subscription.unsubscribe());
        this.subscriptions.length = 0;
        // Complete all subjects to prevent memory leaks
        try {
            this.openaiCallState$.complete();
        }
        catch { /* no-op */ }
        try {
            this.twilioState$.complete();
        }
        catch { /* no-op */ }
        try {
            this.speakingState$.complete();
        }
        catch { /* no-op */ }
        try {
            this.assistantMsg$.complete();
        }
        catch { /* no-op */ }
        try {
            this.userMsg$.complete();
        }
        catch { /* no-op */ }
        try {
            this.error$.complete();
        }
        catch { /* no-op */ }
        try {
            this.toolCalled$.complete();
        }
        catch { /* no-op */ }
        try {
            this.responseDone$.complete();
        }
        catch { /* no-op */ }
        // Clear references
        this.openAIWebSocket = undefined;
        // Note: twilioSocket and voipSocket are marked as ! so we can't set them to undefined
        this.openAICallSettings = undefined;
        this.openAISettingsResolver = undefined;
    }
    initTwilioWebSocket() {
        const twilioCallbacks = {
            onStart: async (params) => {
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
                        await AudioConverter_1.AudioConverter.convertUlawToEnhancedWav(media.payload, filename, {
                            sampleRate: 24000,
                            enableNoiseReduction: true,
                            enableUpsampling: true,
                            enableNormalization: true
                        });
                        console.log(`Individual enhanced media chunk saved: ${filename}.wav`);
                    }
                    catch (error) {
                        console.error('Failed to save individual enhanced media chunk:', error);
                    }
                }
                if (!this.muteState$.getValue()) {
                    try {
                        // Convert μ-law to PCM16 24kHz for better OpenAI processing (in-memory)
                        const pcm16Base64 = await AudioConverter_1.AudioConverter.convertUlawToPcm16Base64Fast(media.payload, 24000);
                        this.openAIWebSocket?.appendAudio(pcm16Base64);
                    }
                    catch (error) {
                        console.error('FFmpeg conversion failed, trying simple conversion:', error);
                        try {
                            // Fallback to simple μ-law to PCM16 conversion
                            const pcm16Base64 = await AudioConverter_1.AudioConverter.convertUlawToPcm16Base64Simple(media.payload, 24000);
                            this.openAIWebSocket?.appendAudio(pcm16Base64);
                        }
                        catch (fallbackError) {
                            console.error('Both conversions failed, skipping this audio chunk:', fallbackError);
                            // Skip this audio chunk since OpenAI expects PCM16 format
                        }
                    }
                    // this.openAIWebSocket?.appendAudio(media.payload);
                }
            },
            onClose: async () => {
                this.openAIWebSocket?.close('call_ended_by_user');
                this.twilioState$.next({ state: 'ended', params: { sessionId: '', fromNumber: '', toNumber: '' } });
                // Convert and save media queue to enhanced WAV files
                if (this.saveCallAsWav && this.mediaQueue.length > 0) {
                    try {
                        console.log(`Converting ${this.mediaQueue.length} media chunks to enhanced 24kHz WAV...`);
                        const sessionId = this.twilioSocket?.callSid || 'unknown-session';
                        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                        const filename = `call-${sessionId}-${timestamp}`;
                        const wavPath = await AudioConverter_1.AudioConverter.convertUlawChunksToEnhancedWav(this.mediaQueue, filename, {
                            sampleRate: 24000,
                            enableNoiseReduction: true,
                            enableUpsampling: true,
                            enableNormalization: true
                        });
                        const relativePath = AudioConverter_1.AudioConverter.getRelativePath(wavPath);
                        console.log(`Enhanced media saved as 24kHz WAV: ${relativePath}`);
                    }
                    catch (error) {
                        console.error('Failed to convert media to enhanced WAV:', error);
                    }
                    this.mediaQueue = [];
                }
            }
        };
        return new TwilioWebSocket_1.TwilioWebSocket(this.voipSocket, twilioCallbacks);
    }
    async createOpenAIWebSocket() {
        const callbacks = {
            onConnected: (socket) => {
                this.openaiCallState$.next('started');
                console.log('Open AI connected');
                this.stopAudio();
                setTimeout(() => {
                    this.isStartDelayActive = false;
                }, this.START_DELAY_MS);
                let language = libs_1.LanguagesByCode[this.openAICallSettings?.language]?.englishName || 'English';
                const customStartMessage = libs_1.GENERAL_PROMPTS.CUSTOM_START_MESSAGE.replace('{language}', language);
                socket.sendMessageWithContext(customStartMessage);
            },
            // onSpeechStarted: this.handleSpeechTruncation.bind(this),
            onToolCalled: (tool, args) => {
                this.toolCalled$.next({ tool, args });
            },
            onClose: (reason) => {
                console.log('OpenAI socket closed');
                this.openAIWebSocket?.close(reason);
                // Get debounce time from agent reaction
                const debounce = 0; //this.endCallAgentReaction(reason);
                // Close Twilio socket after debounce
                if (debounce === 0) {
                    this.twilioSocket.close();
                }
                else {
                    setTimeout(() => {
                        this.twilioSocket.close();
                    }, debounce);
                }
            },
            onAudioReceived: (response) => {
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
            onTranscriptionReceived: (response) => {
                // Add to local buffer for batch saving
                if (response.owner === 'assistant') {
                    this.assistantMsg$.next({ text: response.content, ts: response.timestamp });
                }
                else {
                    this.userMsg$.next({ text: response.content, ts: response.timestamp });
                }
            },
            onResponseDone: async (event) => {
                this.responseDone$.next({ event: event, model: this.openAIWebSocket?.getModel() || '' });
            }
        };
        if (!this.openAICallSettings) {
            throw new Error('OpenAI call settings are required to create OpenAI WebSocket');
        }
        return new OpenAIWebSocket_1.OpenAIWebSocket(this.openAICallSettings, callbacks);
    }
    onCallStarted() {
        return this.callState$.asObservable().pipe((0, rxjs_1.filter)(state => state === 'started'), (0, rxjs_1.map)(x => { }));
    }
    onCallEnded() {
        return this.callState$.asObservable().pipe((0, rxjs_1.filter)(state => state === 'ended'), (0, rxjs_1.map)(x => { }));
    }
    onCurrentSpeakerChange() {
        return this.speakingState$.asObservable();
    }
    onToolCalled() {
        return this.toolCalled$.asObservable();
    }
    onAssistantMessage() {
        return this.assistantMsg$.asObservable();
    }
    onUserMessage() {
        return this.userMsg$.asObservable();
    }
    onError() {
        return this.error$.asObservable();
    }
    // onTwilioStateChange(): Observable<{state: CallState, params: TwilioConnectionParams}> {
    //     return this.twilioState$.asObservable();
    // }
    onResponseDone() {
        return this.responseDone$.asObservable();
    }
    handleSpeechTruncation() {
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
    getSpeakingState() {
        return this.speakingState$.getValue();
    }
    getStatus() {
        return this.callState$.getValue();
    }
    isMuted() {
        return this.muteState$.getValue();
    }
    mute() {
        this.muteState$.next(true);
    }
    unmute() {
        this.muteState$.next(false);
    }
    async playAudio(sound, opts) {
        await TwilioSoundPlayer_1.TwilioSoundPlayer.play(this.twilioSocket, sound, opts);
    }
    stopAudio() {
        TwilioSoundPlayer_1.TwilioSoundPlayer.stop(this.twilioSocket.streamSid);
    }
    onCallStatusChange() {
        return this.callState$.asObservable();
    }
    sendCustomMessageNoContext(text) {
    }
    sendCustomMessageWithContext(text) {
    }
    /**
     * Enable or disable saving individual media chunks as separate enhanced WAV files
     * @param enabled - Whether to save individual chunks
     */
    setSaveIndividualChunks(enabled) {
        this.saveIndividualChunks = enabled;
    }
    /**
     * Enable or disable saving call audio as enhanced WAV files
     * @param enabled - Whether to save call audio
     */
    setSaveCallAsWav(enabled) {
        this.saveCallAsWav = enabled;
    }
}
exports.default = WebSocketCallAdapter;
