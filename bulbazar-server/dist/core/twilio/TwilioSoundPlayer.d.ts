import { TwilioSound } from './TwilioSound';
import { TwilioWebSocket } from './TwilioWebSocket';
/**
 * Streams preloaded audio effects to a Twilio Media Stream.
 * Expects effects in Twilio's outbound format: 8 kHz, mono, μ-law (8-bit) RAW.
 * Send them as base64-encoded chunks via { event: "media", media: { payload } }.
 */
export declare class TwilioSoundPlayer {
    private static readonly SR;
    private static readonly FRAME_MS;
    private static readonly BYTES_PER_SAMPLE;
    private static readonly CHANNELS;
    private static stops;
    /** Stop any effect currently playing on this Twilio stream. */
    static stop(streamSid: string): void;
    /**
     * Play a preloaded sound on the given Twilio socket.
     * @param twilio TwilioWebSocket with a valid streamSid
     * @param sound Which sound to play (key from TwilioSoundBank)
     * @param opts.interrupt If true, stops any currently playing sound on this stream
     */
    static play(twilio: TwilioWebSocket, sound: TwilioSound, opts?: {
        interrupt?: boolean;
    }): Promise<void>;
}
