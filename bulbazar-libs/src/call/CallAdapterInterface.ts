import {Observable} from "rxjs";
import {SpeakingState} from "./CallSpeakingState";

export type CallState = "ready" | "starting" | "started" | "ended";

/** One-off events */
export interface AssistantMessage {
    text: string;
    ts: number; // Date.now()
}

export interface UserMessage {
    text: string;
    ts: number; // Date.now()
}

export interface CallError {
    message: string;
    code?: string;
    cause?: unknown;
}

/** Optional lightweight telemetry sample for dashboards */
export interface CallQualitySample {
    at: number;              // timestamp (ms)
    rttMs?: number;          // round-trip time
    inboundBitrateKbps?: number;
    outboundBitrateKbps?: number;
    inboundJitterMs?: number;
    outboundJitterMs?: number;
    packetsLostIn?: number;
    packetsLostOut?: number;
    audioLevelIn?: number;   // 0..1 (if you sample it)
    audioLevelOut?: number;  // 0..1
}


export interface CallAdapterInterface {


    // Lifecycle
    /** Start as an Observable workflow (so callers can compose/cancel). */
    startCall(): Promise<void>;

    /** Stop/teardown the active call; remainingSeconds is for your billing/logs. */
    endCall(reason?: string): void;

    
    /** Final cleanup: complete streams, release resources. */
    destroy(): void;
    // ─────────────────────────────────────────────────────────────────────────────
    // Event streams (subscribe anywhere: components, services, logs, etc.)
    // Use BehaviorSubject under the hood so late subscribers get the latest value.
    onCallStarted(): Observable<void>;
    onCallEnded(): Observable<void>;
    onCallStatusChange(): Observable<CallState>;
    onCurrentSpeakerChange(): Observable<SpeakingState>;
    onToolCalled(): Observable<{ tool: string, args: any }>;
    onAssistantMessage(): Observable<AssistantMessage>;
    onUserMessage(): Observable<UserMessage>;
    onError(): Observable<CallError>;

    // ─────────────────────────────────────────────────────────────────────────────
    // Current snapshots (handy for useSyncExternalStore/getter patterns)
    getStatus(): CallState;
    getSpeakingState(): SpeakingState;



    // call behavior settings
    mute(): void;
    unmute(): void;

    isMuted(): boolean;

    // ─────────────────────────────────────────────────────────────────────────────
    // Messaging (to your assistant/agent)
    sendCustomMessageWithContext(text: string): void;
    sendCustomMessageNoContext(text: string): void;

    // ─────────────────────────────────────────────────────────────────────────────
    // Devices
    // updateAudioInputDevice(deviceId: string): void;
    // updateAudioOutputDevice(deviceId: string): void;
    // setDevices(devices: AudioDevices): void;
}