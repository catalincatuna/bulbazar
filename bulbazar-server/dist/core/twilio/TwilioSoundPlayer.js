"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwilioSoundPlayer = void 0;
const TwilioSoundBank_1 = require("./TwilioSoundBank");
/**
 * Streams preloaded audio effects to a Twilio Media Stream.
 * Expects effects in Twilio's outbound format: 8 kHz, mono, μ-law (8-bit) RAW.
 * Send them as base64-encoded chunks via { event: "media", media: { payload } }.
 */
class TwilioSoundPlayer {
    /** Stop any effect currently playing on this Twilio stream. */
    static stop(streamSid) {
        this.stops.get(streamSid)?.stop();
    }
    /**
     * Play a preloaded sound on the given Twilio socket.
     * @param twilio TwilioWebSocket with a valid streamSid
     * @param sound Which sound to play (key from TwilioSoundBank)
     * @param opts.interrupt If true, stops any currently playing sound on this stream
     */
    static async play(twilio, sound, opts = {}) {
        const { interrupt = true } = opts;
        const sid = twilio.streamSid;
        if (!sid)
            throw new Error('Twilio stream not ready');
        // Optionally interrupt any ongoing playback on this stream
        if (interrupt)
            this.stop(sid);
        // Get μ-law 8 kHz mono raw buffer (preloaded in TwilioSoundBank)
        const ulaw = TwilioSoundBank_1.TwilioSoundBank.get(sound);
        if (!ulaw || ulaw.length === 0)
            return;
        // Compute frame size (bytes per 20 ms)
        const samplesPerFrame = Math.floor((this.SR * this.FRAME_MS) / 1000); // 8000*0.02 = 160 samples
        const frameBytes = samplesPerFrame * this.BYTES_PER_SAMPLE * this.CHANNELS; // 160 bytes
        // Cooperative stop handle for this stream
        let stopped = false;
        const handle = { stop: () => (stopped = true) };
        this.stops.set(sid, handle);
        try {
            for (let off = 0; off < ulaw.length; off += frameBytes) {
                if (stopped || !twilio.streamSid)
                    break;
                const chunk = ulaw.subarray(off, Math.min(off + frameBytes, ulaw.length));
                const payload = chunk.toString('base64'); // Twilio expects base64
                // Your TwilioWebSocket packs it into { event:"media", media:{ payload } }
                twilio.sendAudioData(payload);
                twilio.mark?.(); // optional marker
                // Pace chunks ~20 ms apart
                await sleep(this.FRAME_MS);
            }
        }
        finally {
            // Clear stop handle if it's still ours
            if (this.stops.get(sid) === handle)
                this.stops.delete(sid);
        }
    }
}
exports.TwilioSoundPlayer = TwilioSoundPlayer;
// Twilio Media Streams (outbound) format
TwilioSoundPlayer.SR = 8000; // Hz
TwilioSoundPlayer.FRAME_MS = 20; // 20 ms per media chunk
TwilioSoundPlayer.BYTES_PER_SAMPLE = 1; // μ-law = 8-bit
TwilioSoundPlayer.CHANNELS = 1; // mono
// Per-stream playback control (interrupt/stop)
TwilioSoundPlayer.stops = new Map();
function sleep(ms) {
    return new Promise((res) => setTimeout(res, ms));
}
