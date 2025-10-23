import {SpeakingState} from "./CallSpeakingState";
import {CallAdapterInterface} from "./CallAdapterInterface";
import {SessionBehaviorMonitor} from "./SessionBehaviorMonitor";

export type TerminateReason =
    | 'idle_timeout'
    | 'no_user_response'
    | 'call_ended_by_user'
    | 'time_limit_reached'
    | 'cleanup'
    | 'farewell_detected'
    | 'redirect_detected';

type TerminatePolicyConfig = {
    /** End the call if nobody says anything for this long. */
    idleTimeoutMs: number;
    /** After assistant speaks, end if user doesn't answer within this window. */
    noUserResponseMs: number;
    /** Optional hard cap on the call duration (0 = disabled). */
    maxCallDurationMs?: number;
};

export class TerminateCallSessionMonitor implements SessionBehaviorMonitor<'call_should_end'> {
    private readonly cfg: Required<TerminatePolicyConfig>;
    private listeners = new Map<'call_should_end', Set<(payload: any) => void>>();

    private idleTimeout: ReturnType<typeof setTimeout> | null = null;
    private noUserTimer: ReturnType<typeof setTimeout> | null = null;
    private maxDurTimer: ReturnType<typeof setTimeout> | null = null;

    private ended = false;
    private active = false;             // 👈 gating flag per call
    private epoch = 0;                  // 👈 monotonic; guards late events

    private readonly call: CallAdapterInterface;
    private subs: Array<{ unsubscribe: () => void }> = [];

    constructor(call: CallAdapterInterface, config?: Partial<TerminatePolicyConfig>) {
        this.call = call;
        this.cfg = {
            idleTimeoutMs: 15_000,
            noUserResponseMs: 20_000,
            maxCallDurationMs: 0,
            ...config,
        };
        this.connectWithCallAdapter();
    }

    private connectWithCallAdapter() {
        // Subscribe ONCE to call state changes
        this.subs.push(
            this.call.onCallStarted().subscribe(() => this.startMonitoring()),
        );
        this.subs.push(
            this.call.onCallEnded().subscribe(() => this.stopMonitoring()),
        );

        // Subscribe ONCE to speaking state; gate with `active`
        this.subs.push(
            this.call.onCurrentSpeakerChange().subscribe((state) => this.handleSpeakingStateChange(state)),
        );
    }

    private startMonitoring(): void {
        this.epoch++;           // new generation
        this.active = true;     // gate opens
        this.ended = false;
        this.clearAllTimers();

        // Optional max call duration
        if (this.cfg.maxCallDurationMs > 0) {
            const myEpoch = this.epoch;
            this.maxDurTimer = setTimeout(() => {
                if (!this.active || this.ended || myEpoch !== this.epoch) return;
                this.emitTerminate('time_limit_reached');
            }, this.cfg.maxCallDurationMs);
        }
    }

    private stopMonitoring(): void {
        this.active = false;
        this.ended = true;
        this.clearAllTimers();
    }

    private clearAllTimers() {
        if (this.idleTimeout) { clearTimeout(this.idleTimeout); this.idleTimeout = null; }
        if (this.noUserTimer) { clearTimeout(this.noUserTimer); this.noUserTimer = null; }
        if (this.maxDurTimer)  { clearTimeout(this.maxDurTimer);  this.maxDurTimer  = null; }
    }

    onDecision(event: 'call_should_end', callback: (payload: any) => void): this {
        const set = this.listeners.get('call_should_end') ?? new Set();
        set.add(callback);
        this.listeners.set('call_should_end', set);
        return this;
    }

    private handleSpeakingStateChange(state: SpeakingState) {
        if (!this.active || this.ended) return;

        // Reset idle timer for each state transition deterministically
        if (this.idleTimeout) { clearTimeout(this.idleTimeout); this.idleTimeout = null; }

        switch (state) {
            case 'user_speaking':
                // User started: cancel "no user response" timer (if any)
                if (this.noUserTimer) { clearTimeout(this.noUserTimer); this.noUserTimer = null; }
                break;

            case 'assistant_speaking':
                // Assistant started: cancel "no user response" + schedule a new "no response" after it stops (handled elsewhere)
                if (this.noUserTimer) { clearTimeout(this.noUserTimer); this.noUserTimer = null; }
                break;

            case 'neither_speaking': {
                // Start/refresh idle timer every time we enter neither_speaking
                const myEpoch = this.epoch;
                this.idleTimeout = setTimeout(() => {
                    if (!this.active || this.ended || myEpoch !== this.epoch) return;
                    this.emitTerminate('idle_timeout');
                }, this.cfg.idleTimeoutMs);

                // Also (optional) start a “no user response” window if last speaker was the assistant.
                // If you have the last-speaker info available, gate it here; otherwise you can start it
                // from your adapter’s 'output_audio_buffer.stopped' hook and call a small API here.
                break;
            }
        }
    }

    // Optional: allow adapter to signal "assistant finished speaking" so we start the no-response timer cleanly
    public armNoUserResponseWindow() {
        if (!this.active || this.ended) return;
        if (this.noUserTimer) { clearTimeout(this.noUserTimer); this.noUserTimer = null; }
        const myEpoch = this.epoch;
        this.noUserTimer = setTimeout(() => {
            if (!this.active || this.ended || myEpoch !== this.epoch) return;
            this.emitTerminate('no_user_response');
        }, this.cfg.noUserResponseMs);
    }

    private emitTerminate(reason: TerminateReason) {
        if (!this.active || this.ended) return;
        this.ended = true;
        this.active = false;
        this.emit('call_should_end', reason);
        this.clearAllTimers();
    }

    private emit(event: 'call_should_end', payload: any) {
        const set = this.listeners.get(event);
        if (!set || set.size === 0) return;
        for (const cb of set) cb(payload);
    }

    destroy(): void {
        this.stopMonitoring();
        for (const sub of this.subs) { try { sub.unsubscribe(); } catch {} }
        this.subs = [];
        this.listeners.clear();
    }
}
