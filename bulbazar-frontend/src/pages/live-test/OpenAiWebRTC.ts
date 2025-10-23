import {WebrtcSession} from "@/model/webrtc-session.ts";
import {BehaviorSubject, Observable, Subject} from "rxjs";
import {WebRTCCallState} from "@/pages/properties/utils/WebRTCCallState.ts";

const MUTED_DEFAULT_STATE = true;

/**
 * Wrapper over RTC methods; exposes basic events and handlers.
 */
export class OpenAIWebRTC {
    readonly OPEN_AI_URL = 'https://api.openai.com/v1/realtime';

    private peerConnection?: RTCPeerConnection;
    private dataChannel?: RTCDataChannel;

    private inputDevice?: string;
    private outputDevice?: string;
    private incomingAudioElement?: HTMLAudioElement;

    // mic control
    private micTrack?: MediaStreamTrack;
    private micMuted = MUTED_DEFAULT_STATE; // current desired mute state

    private readonly connectionState$ = new BehaviorSubject<WebRTCCallState>(WebRTCCallState.NOT_STARTED);
    private readonly messageEvent$ = new Subject<any>();

    constructor(inputDevice?: string, outputDevice?: string) {
        this.inputDevice = inputDevice;
        this.outputDevice = outputDevice;
    }

    // ======== Public API

    sendDataChannelMessage(obj: any) {
        if (!this.dataChannel) throw new Error('Data channel is undefined');
        this.dataChannel.send(JSON.stringify(obj));
    }

    onConnectionStateChange(): Observable<WebRTCCallState> {
        return this.connectionState$.asObservable();
    }

    onMessageEvent(): Observable<any> {
        return this.messageEvent$.asObservable();
    }

    async startCall(session: WebrtcSession): Promise<void> {
        this.setState(WebRTCCallState.STARTING);

        const timeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('TIMEOUT')), 10000);
        });

        try {
            await Promise.race([this.initConnection(session), timeoutPromise]);
        } catch (err: any) {
            this.setState(WebRTCCallState.ENDED);
            console.error(err);
            const errorCode = err?.message === 'TIMEOUT' ? 'TIMEOUT' : 'INTERNAL_ERROR';
            throw new Error(errorCode);
        }
    }

    public closeCall(): void {
        console.log('closing call')
        try {
            if (this.dataChannel && this.dataChannel.readyState === "open") {
                this.dataChannel.close();
            }
        } catch {}

        if (this.peerConnection) {
            this.peerConnection.getSenders().forEach(sender => {
                try { sender.track?.stop(); } catch {}
            });
            try { this.peerConnection.close(); } catch {}
        }

        // detach and remove the hidden audio element
        if (this.incomingAudioElement) {
            try { this.incomingAudioElement.srcObject = null; } catch {}
            try { this.incomingAudioElement.remove(); } catch {}
            this.incomingAudioElement = undefined;
        }

        this.micTrack = undefined;
        this.setState(WebRTCCallState.ENDED);
        // set it back to the default value
        this.setMicMuted(MUTED_DEFAULT_STATE);

    }

    // Update audio output device during an active call
    public updateAudioOutputDevice(deviceId: string): void {
        this.outputDevice = deviceId;

        if (this.incomingAudioElement && 'setSinkId' in this.incomingAudioElement) {
            (this.incomingAudioElement as any).setSinkId(deviceId)
                .then(() => console.log('Audio output device updated to:', deviceId))
                .catch((error: any) => console.warn('Failed to update audio output device:', error));
        }

        // (Optional) update any other <audio> elements that have a stream
        const audioElements = document.querySelectorAll('audio');
        audioElements.forEach(audioEl => {
            if (audioEl.srcObject && 'setSinkId' in audioEl && audioEl !== this.incomingAudioElement) {
                (audioEl as any).setSinkId(deviceId)
                    .then(() => console.log('Additional audio output device updated to:', deviceId))
                    .catch((error: any) => console.warn('Failed to update additional audio output device:', error));
            }
        });
    }

    public updateAudioInputDevice(deviceId: string): void {
        this.inputDevice = deviceId;

        const state = this.connectionState$.getValue();
        if (state === WebRTCCallState.RUNNING || state === WebRTCCallState.STARTING) {
            // We don't hot-swap input during a call by design.
            console.info("[WebRTC] Input device updated for next call (current call unaffected).");
            return;
        }

        // Optional: if a previous mic track exists from an ended call, stop it so the
        // browser can release the old device handle before the next call.
        if (this.micTrack) {
            try { this.micTrack.stop(); } catch {}
            this.micTrack = undefined;
        }

        console.info("[WebRTC] Input device set; will be used on next start:", deviceId);
    }

    // Public mic controls
    public muteMicrophone(): void {
        this.setMicMuted(true);
    }

    public unmuteMicrophone(): void {
        if (this.connectionState$.getValue() !== WebRTCCallState.RUNNING) return;
        this.setMicMuted(false);
    }

    public isMuted(): boolean {
        return this.micMuted;
    }

    // ======== Internals

    private setMicMuted(muted: boolean) {
        this.micMuted = muted;
        if (this.micTrack) {
            this.micTrack.enabled = !muted; // true → audio flows; false → muted
        }
    }

    private async initConnection(session: WebrtcSession): Promise<void> {
        // Peer connection
        this.peerConnection = new RTCPeerConnection({
            iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        });

        // Hidden audio element for remote media (helps iOS autoplay)
        const audioEl = document.createElement("audio");
        audioEl.autoplay = true;
        audioEl.style.display = "none";
        document.body.appendChild(audioEl);
        this.incomingAudioElement = audioEl;

        // Route remote audio
        this.peerConnection.ontrack = (e) => {
            audioEl.srcObject = e.streams[0];
        };

        // Apply sinkId if provided
        if (this.outputDevice && 'setSinkId' in audioEl) {
            (audioEl as any).setSinkId(this.outputDevice)
                .catch((error: any) => console.error('WebRTC: Failed to set audio output device:', error));
        }

        // Get mic and add to PC
        const audioConstraints: MediaStreamConstraints = {
            audio: this.inputDevice ? { deviceId: { exact: this.inputDevice } } : true
        };
        const audioStream = await navigator.mediaDevices.getUserMedia(audioConstraints);

        // keep reference to the mic track
        this.micTrack = audioStream.getAudioTracks()[0];

        // apply current mute state (in case caller muted before start)
        this.micTrack.enabled = !this.micMuted;

        // add track
        this.peerConnection.addTrack(this.micTrack, audioStream);

        // Data channel
        this.dataChannel = this.peerConnection.createDataChannel("openai-events", { ordered: true });

        // SDP offer/answer
        const offer = await this.peerConnection.createOffer({ offerToReceiveAudio: true });
        await this.peerConnection.setLocalDescription(offer);

        const openAIAnswer = await this.startOpenAISession(offer, session);
        await this.peerConnection.setRemoteDescription({ type: "answer", sdp: openAIAnswer });

        this.subscribeToEvents();
    }

    private subscribeToEvents(): void {
        this.peerConnection!.onconnectionstatechange = () => {
            // hook if you want to log states
        };

        this.dataChannel!.onclose = () => {
            console.log('CHANNEL CLOSE');
            this.setState(WebRTCCallState.ENDED);
        };

        // NOTE: If you prefer to flip to RUNNING on session.created, do it in onmessage.
        this.dataChannel!.onopen = () => {
            this.setState(WebRTCCallState.RUNNING);
        };

        this.dataChannel!.addEventListener('message', (event: MessageEvent) => {
            const response = JSON.parse(event.data);
            this.messageEvent$.next(response);
        });
    }

    setState(state: WebRTCCallState) {
        this.connectionState$.next(state);
    }

    public sendMessageNoContext(message: string) {
        this.sendDataChannelMessage({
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
        this.sendDataChannelMessage({
            type: 'conversation.item.create',
            item: {
                type: 'message',
                role: 'system',
                content: [{ type: 'input_text', text: message }]
            }
        });

        console.log('sent message with context', message);

        this.sendDataChannelMessage({
            type: 'response.create',
            response: { modalities: ["text", "audio"] }
        });
    }

    private async startOpenAISession(
        offer: RTCSessionDescriptionInit,
        session: WebrtcSession
    ): Promise<string> {
        const openAISdpResponse = await fetch(`${this.OPEN_AI_URL}?model=${session.aiModel}`, {
            method: "POST",
            body: offer.sdp,
            headers: {
                Authorization: `Bearer ${session.openAISecret}`,
                "Content-Type": "application/sdp",
            },
        });

        return await openAISdpResponse.text();
    }
}
