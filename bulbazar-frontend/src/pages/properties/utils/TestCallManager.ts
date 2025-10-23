
import {BehaviorSubject, Observable, Subject, Subscription} from "rxjs";

import { WebRTCCallAdapter } from "@/pages/live-test/WebRTCCallAdapter";
import {toast} from "sonner";
import {AssistantMessage, CallAdapterInterface, CallState, SessionBehaviorMonitor, SpeakingState, TerminateCallSessionMonitor, UserMessage} from "@bulbazar/libs";

export interface CallError { message: string; cause?: unknown; }

interface TestCallManagerOptions {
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


export class TestCallManager {
    private readonly webRTCCallAdapter: WebRTCCallAdapter;    // private readonly user: User;

    private readonly subscriptions: Subscription[] = [];
    private destroyed = false;

    // Exposed event streams
    private readonly callState$ = new BehaviorSubject<CallState>("ready");
    private readonly speakingState$ = new BehaviorSubject<SpeakingState>("neither_speaking");
    private readonly assistantMsg$ = new Subject<AssistantMessage>();
    private readonly userMsg$ = new Subject<UserMessage>();
    private readonly error$ = new Subject<CallError>();
    private readonly toolCalled$ = new Subject<{tool: string, args: any}>();

    private readonly monitors: SessionBehaviorMonitor<any>[] = [];


    constructor(opts: TestCallManagerOptions) {
        console.log('Creating test call manager =================')
        // this.user = opts.user;
        this.webRTCCallAdapter = new WebRTCCallAdapter(opts as any);
        const s1 = this.webRTCCallAdapter.onCallStatusChange().subscribe((state: CallState) => {
            console.log('CALL STATUS CHANGE', state);
            this.callState$.next(state);
        });
        const s2 = this.webRTCCallAdapter.onCurrentSpeakerChange().subscribe((state: SpeakingState) => {
            this.speakingState$.next(state);
        });
        const s3 = this.webRTCCallAdapter.onToolCalled().subscribe(({tool, args}) => {
            this.toolCalled$.next({tool, args});
        });
        const s4 = this.webRTCCallAdapter.onAssistantMessage().subscribe((msg: AssistantMessage) => {
            this.assistantMsg$.next(msg);
        });
        const s5 = this.webRTCCallAdapter.onUserMessage().subscribe((msg: UserMessage) => {
            this.userMsg$.next(msg);
        });
        const s6 = this.webRTCCallAdapter.onError().subscribe((error: CallError) => {
            this.error$.next(error);
        });
        this.subscriptions.push(s1, s2, s3, s4, s5, s6);
        this.createMonitors();
    }

    private createMonitors() {
        const terminateCallMonitor = new TerminateCallSessionMonitor(this.webRTCCallAdapter);
        terminateCallMonitor.onDecision('call_should_end', (reason: string) => {
            toast.info('Call ended due to inactivity');
            this.endCall(reason);
        });
        this.monitors.push(terminateCallMonitor);
    }

    public startCall(): Promise<void> {
        return this.webRTCCallAdapter.startCall();
    }



    public sendCustomMessageNoContext(text: string): boolean {
        try {
            this.webRTCCallAdapter.sendCustomMessageNoContext(text);
            return true;
        } catch (error) {
            console.error('Error sending custom message:', error);
            // this.onError?.(error instanceof Error ? error : new Error('Unknown error sending message'));
            return false;
        }
    }

    public sendCustomMessageWithContext(text: string): boolean {
        try {
            this.webRTCCallAdapter.sendCustomMessageWithContext(text);
            return true;
        } catch (error) {
            console.error('Error sending custom message:', error);
            // this.onError?.(error instanceof Error ? error : new Error('Unknown error sending message'));
            return false;
        }
    }

    getSpeakingState(): SpeakingState {
        return this.speakingState$.getValue();
    }

    getStatus(): CallState {
        return this.callState$.getValue();
    }

    onAssistantMessage(): Observable<AssistantMessage> {
        return this.assistantMsg$.asObservable();
    }

    onError(): Observable<CallError> {
        return this.error$.asObservable();
    }

    onCurrentSpeakerChange(): Observable<SpeakingState> {
        return this.speakingState$.asObservable();
    }

    onToolCalled(): Observable<{ tool: string, args: any }> {
        return this.toolCalled$.asObservable();
    }

    onCallStatusChange(): Observable<CallState> {
        return this.callState$.asObservable();
    }

    onUserMessage(): Observable<UserMessage> {
        return this.userMsg$.asObservable();
    }

    setDevices(devices: {inputId?: string, outputId?: string}): void {
        this.webRTCCallAdapter.setDevices(devices);
    }

    // Method to update audio output device during an active call
    public updateAudioOutputDevice(deviceId: string): void {
        this.webRTCCallAdapter.updateAudioOutputDevice(deviceId);
    }

    updateAudioInputDevice(deviceId: string): void {
        this.webRTCCallAdapter.updateAudioInputDevice(deviceId);
    }

    async endCall(reason?: string): Promise<void> {

        this.webRTCCallAdapter.endCall(reason);
    }


    public mute(): void {
        this.webRTCCallAdapter.mute();
    }
    public unmute(): void {
        this.webRTCCallAdapter.unmute();
    }
    
    public isMuted(): boolean {
        return this.webRTCCallAdapter.isMuted();
    }

    /**
     * This is very important to be called in order to deallocate all the resources and subscriptions
     */
    public destroy(): void {
        if (this.destroyed) return;
        this.destroyed = true;

        // Best-effort: close the active call/peer connection
        try {
            this.webRTCCallAdapter.endCall();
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
        this.monitors.forEach(m => m.destroy());
        console.log('monitors destroyed');

    }

}
