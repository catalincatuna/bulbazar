import {filter, map, Observable, Subject, Subscription} from "rxjs";
import { BehaviorSubject } from "rxjs";
import {AssistantMessage, CallState, SpeakingState, UserMessage} from '@bulbazar/libs';
import { OpenAIWebRTC } from "./OpenAiWebRTC";
import { WebRTCCallState } from "../properties/utils/WebRTCCallState";
import { WebRTCSessionsService } from "@/services/WebRTCSessionsService";
import {
    Conversation_Item_InputAudioTranscription_Completed,
    Response_Done,
    SessionCreated
} from "@/pages/properties/utils/OpenAIEvents.ts";
import { CallAdapterInterface } from "../../../../bulbazar-libs/src/call/CallAdapterInterface";


interface WebRTCCallAdapterOptions {
    propertyId: string;
    language: string;
    inputDeviceId?: string;
    outputDeviceId?: string;
    onStatusChange?: (state: CallState) => void;
    onAssistantMessage?: (msg: string) => void;
    onUserMessage?: (msg: string) => void;
    onSpeakingStateChange?: (state: SpeakingState) => void;
    onError?: (error: Error) => void;
}


export class WebRTCCallAdapter implements CallAdapterInterface {

    private readonly webRTCCall: OpenAIWebRTC;
    private readonly callState$: BehaviorSubject<CallState> = new BehaviorSubject<CallState>("ready");
    private readonly speakingState$: BehaviorSubject<SpeakingState> = new BehaviorSubject<SpeakingState>("neither_speaking");
    private readonly assistantMsg$: Subject<AssistantMessage> = new Subject<AssistantMessage>();
    private readonly userMsg$: Subject<UserMessage> = new Subject<UserMessage>();
    private readonly error$: Subject<Error> = new Subject<Error>();
    private readonly toolCalled$: Subject<{tool: string, args: any}> = new Subject<{tool: string, args: any}>();
    private readonly subscriptions: Subscription[] = [];

    private readonly propertyId: string;
    private readonly defaultLanguage: string;

    private readonly GREETINGS_MUTE_DELAY = 1500; // small tail (200–300ms)


    private unmuteTimer: number | null = null;
    private destroyed = false;
    private callEpoch = 0; // incrementing on each call


    constructor(opts: WebRTCCallAdapterOptions) {

        this.webRTCCall = new OpenAIWebRTC(opts.inputDeviceId, opts.outputDeviceId);
        this.propertyId = opts.propertyId;
        this.defaultLanguage = opts.language;

        const s1 = this.webRTCCall
            .onConnectionStateChange()
            .subscribe((state: WebRTCCallState) => {
                switch (state) {
                    case WebRTCCallState.NOT_STARTED: this.setCallState("ready"); break;
                    case WebRTCCallState.STARTING:    this.setCallState("starting"); break;
                    case WebRTCCallState.RUNNING:     this.setCallState("started"); break;
                    case WebRTCCallState.ENDED:       this.setCallState("ended"); break;
                }
            });

        const s2 = this.webRTCCall
            .onMessageEvent()
            .subscribe(event => {
                this.handleMessageEvent(event);
            });
        this.subscriptions.push(s1, s2);

    }

    private setCallState(state: CallState) {
        this.callState$.next(state);
    }

    onCallStarted(): Observable<void> {
        return this.callState$.asObservable().pipe(filter(state => state === 'started'), map(() => {}));
    }
    onCallEnded(): Observable<void> {
        return this.callState$.asObservable().pipe(filter(state => state === 'ended'), map(() => {}));
    }

    public async startCall(): Promise<void> {
        if (this.getStatus() !== 'ended' && this.getStatus() !== 'ready') return; // idempotent
        this.callEpoch++;
        this.resetPerCall();                // <-- new
        this.webRTCCall.muteMicrophone();   // gate user until greeting tail

        try {
            const session = await WebRTCSessionsService.createSession(this.propertyId);
            await this.webRTCCall.startCall(session);
        }
        catch(error) {
            // this.error$.next(Error(error.message as unknown as string));
            this.webRTCCall.closeCall();   
        }
        // Optionally await a “running” signal:
        // await firstValueFrom(this.onCallStarted());

    }

    public endCall(reason?: string): void {
        if (this.getStatus() === 'ended' || this.getStatus() === 'ready') return; // idempotent
        this.clearUnmuteTimer();
        this.webRTCCall.closeCall();          // must tear down PC/tracks
        this.speakingState$.next('neither_speaking');
        this.setCallState('ended');           // you already do this via state changes too
        // Optional: immediately go back to ready so UI can redial:
        // queueMicrotask(() => this.setCallState('ready'));
    }

    private resetPerCall() {
        this.clearUnmuteTimer();
        this.speakingState$.next('neither_speaking');
        // Any other per-call flags you add later
    }

    private clearUnmuteTimer() {
        if (this.unmuteTimer) { clearTimeout(this.unmuteTimer); this.unmuteTimer = null; }
    }

    
    private handleMessageEvent(event: any) {
        switch (event.type) {
            case 'session.created':
                const sessionCreate = event as SessionCreated;
                this.sayGreetingsMessage();
                // we handle the start from other places
                break;
            case 'input_audio_buffer.speech_started':
                this.speakingState$.next('user_speaking');
                break;
            case 'input_audio_buffer.speech_stopped':
                if(this.speakingState$.getValue() === 'user_speaking') {
                    this.speakingState$.next('neither_speaking');
                }
                break;
            case 'conversation.item.input_audio_transcription.completed':
                const transcriptEvent = event as Conversation_Item_InputAudioTranscription_Completed;
                this.userMsg$.next({text: transcriptEvent.transcript, ts: new Date().getTime()});
                break;
            case 'response.created':
            case 'conversation.item.input_audio_transcription.delta':
            case 'conversation.item.created':
            case 'conversation.item.truncated':
            case 'response.content_part.added':
            case 'response.content_part.done':
            case 'response.audio.done':
            case 'response.function_call_arguments.delta':
            case 'response.function_call_arguments.done':
            case 'response.output_item.done':
            case 'response.output_item.added':
            case 'response.audio_transcript.delta':// const responseAudioTranscriptDelta = event as Response_AudioTranscript_Delta;
            case 'output_audio_buffer.cleared':
            case 'input_audio_buffer.committed':
            case 'rate_limits.updated':
                break;
            case 'response.audio_transcript.done':
                this.assistantMsg$.next(event.transcript);
                break;
            case 'output_audio_buffer.started':
                this.speakingState$.next('assistant_speaking');
                break;
            case 'output_audio_buffer.stopped':
                const epochAtSchedule = this.callEpoch;
                if (this.unmuteTimer) clearTimeout(this.unmuteTimer);
                this.unmuteTimer = window.setTimeout(() => {
                    if (epochAtSchedule !== this.callEpoch) return;        // call restarted
                    if (this.getStatus() !== 'started') return;            // not active
                    this.webRTCCall.unmuteMicrophone();
                    this.unmuteTimer = null;
                }, this.GREETINGS_MUTE_DELAY);
                if (this.speakingState$.getValue() === 'assistant_speaking') {
                    this.speakingState$.next('neither_speaking');
                }
                break;
            case 'response.done':
                const responseDone = event as Response_Done;
                if (responseDone.response?.output[0]?.type === "function_call") {
                    this.toolCalled$.next({tool: event.response?.output[0]?.name, args: event.response?.output[0]?.arguments});
                }
                break;
            case 'error':
                console.error(event);
                break;
            default:
                console.log('OpenAI event not handled:', event);
                break;
        }
    }

    private sayGreetingsMessage(): void {
        this.webRTCCall.sendDataChannelMessage({
            type: "response.create",
            response: {
                // use session defaults unless you override here
                modalities: ["audio","text"],        // or ["audio"] if you don't log text let's not override
                instructions: `Say to the user 'Hello, how can I help you?', in ${this.defaultLanguage}'`,
            }
        })

    }

    public onCallStatusChange(): Observable<CallState> {
        return this.callState$.asObservable();
    }
    public onCurrentSpeakerChange(): Observable<SpeakingState> {
        return this.speakingState$.asObservable();
    }
    public onToolCalled(): Observable<{tool: string, args: any}> {
        return this.toolCalled$.asObservable();
    }
    public onAssistantMessage(): Observable<AssistantMessage> {
        return this.assistantMsg$.asObservable();
    }
    public onUserMessage(): Observable<UserMessage> {
        return this.userMsg$.asObservable();
    }
    public onError(): Observable<Error> {
        return this.error$.asObservable();
    }

    public getStatus(): CallState {
        return this.callState$.getValue();
    }
    public getSpeakingState(): SpeakingState {
        return this.speakingState$.getValue();
    }



    // mic settings
    public mute(): void {
        this.webRTCCall.muteMicrophone();
    }

    public unmute(): void {
        this.webRTCCall.unmuteMicrophone();
    }

    public isMuted(): boolean {
        return this.webRTCCall.isMuted();
    }


    sendCustomMessageWithContext(message: string): void {
        this.webRTCCall.sendMessageWithContext(message);
    }
    sendCustomMessageNoContext(message: string): void {
        this.webRTCCall.sendMessageNoContext(message);
    }


    public destroy(): void {
        console.log('destroy');
        if (this.destroyed) return;
        this.destroyed = true;

        // Best-effort: close the active call/peer connection
        try {
            this.webRTCCall.closeCall();
        } catch { /* no-op */ }

        // Unsubscribe any reactive listeners
        for (const sub of this.subscriptions) {
            try { sub.unsubscribe(); } catch { /* no-op */ }
        }
        this.subscriptions.length = 0;

        // Move state to "ended" and complete subjects so late subscribers don't hang
        try { this.callState$.next("ended"); } catch { /* no-op */ }

        this.callState$.complete();
        this.speakingState$.complete();
        this.assistantMsg$.complete();
        this.userMsg$.complete();
        this.error$.complete();
        this.toolCalled$.complete();

    }



    public updateAudioOutputDevice(deviceId: string): void {
        this.webRTCCall.updateAudioOutputDevice(deviceId);
    }

    public updateAudioInputDevice(deviceId: string): void {
        this.webRTCCall.updateAudioInputDevice(deviceId);
    }
    
    public setDevices(devices: {inputId?: string, outputId?: string}): void {
        if (devices.inputId) {
            this.webRTCCall.updateAudioInputDevice(devices.inputId);
        }
        if (devices.outputId) {
            this.webRTCCall.updateAudioOutputDevice(devices.outputId);
        }

    }




}