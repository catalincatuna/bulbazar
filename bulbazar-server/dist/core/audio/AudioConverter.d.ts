export declare class AudioConverter {
    private static readonly UPLOADS_DIR;
    private static readonly AUDIO_DIR;
    /**
     * Ensures the audio directory exists
     */
    private static ensureAudioDirectory;
    /**
     * Converts μ-law audio data to WAV and saves it to disk
     * @param ulawData - Base64 encoded μ-law audio data
     * @param filename - Optional filename, will generate UUID if not provided
     * @returns Promise<string> - The path to the saved WAV file
     */
    static convertUlawToWav(ulawData: string, filename?: string): Promise<string>;
    /**
     * Converts multiple μ-law audio chunks to a single WAV file
     * @param ulawChunks - Array of base64 encoded μ-law audio chunks
     * @param filename - Optional filename, will generate UUID if not provided
     * @returns Promise<string> - The path to the saved WAV file
     */
    static convertUlawChunksToWav(ulawChunks: string[], filename?: string): Promise<string>;
    /**
     * Alternative method using raw PCM μ-law format
     * @param ulawData - Base64 encoded μ-law audio data
     * @param filename - Optional filename, will generate UUID if not provided
     * @returns Promise<string> - The path to the saved WAV file
     */
    static convertUlawToWavRaw(ulawData: string, filename?: string): Promise<string>;
    /**
     * Converts μ-law audio data to high-quality 24kHz PCM WAV with enhancement
     * @param ulawData - Base64 encoded μ-law audio data
     * @param filename - Optional filename, will generate UUID if not provided
     * @param options - Enhancement options
     * @returns Promise<string> - The path to the saved WAV file
     */
    static convertUlawToEnhancedWav(ulawData: string, filename?: string, options?: {
        sampleRate?: number;
        enableNoiseReduction?: boolean;
        enableUpsampling?: boolean;
        enableNormalization?: boolean;
    }): Promise<string>;
    /**
     * Converts multiple μ-law audio chunks to a single enhanced 24kHz WAV file
     * @param ulawChunks - Array of base64 encoded μ-law audio chunks
     * @param filename - Optional filename, will generate UUID if not provided
     * @param options - Enhancement options
     * @returns Promise<string> - The path to the saved WAV file
     */
    static convertUlawChunksToEnhancedWav(ulawChunks: string[], filename?: string, options?: {
        sampleRate?: number;
        enableNoiseReduction?: boolean;
        enableUpsampling?: boolean;
        enableNormalization?: boolean;
    }): Promise<string>;
    /**
     * Applies audio enhancements using FFmpeg filters
     * @param inputPath - Path to input WAV file
     * @param outputPath - Path to output enhanced WAV file
     * @param options - Enhancement options
     */
    private static applyAudioEnhancements;
    /**
     * Simple noise reduction using basic audio filters
     * @param inputPath - Path to input WAV file
     * @param outputPath - Path to output WAV file
     */
    private static applyBasicNoiseReduction;
    /**
     * Converts μ-law audio data to PCM16 format for OpenAI WebSocket (in-memory)
     * @param ulawData - Base64 encoded μ-law audio data
     * @param targetSampleRate - Target sample rate (default: 24000)
     * @returns Promise<Buffer> - PCM16 audio buffer
     */
    static convertUlawToPcm16(ulawData: string, targetSampleRate?: number): Promise<Buffer>;
    /**
     * Converts μ-law audio data to base64 encoded PCM16 for OpenAI WebSocket
     * @param ulawData - Base64 encoded μ-law audio data
     * @param targetSampleRate - Target sample rate (default: 24000)
     * @returns Promise<string> - Base64 encoded PCM16 audio data
     */
    static convertUlawToPcm16Base64(ulawData: string, targetSampleRate?: number): Promise<string>;
    /**
     * Fast in-memory conversion of μ-law to PCM16 for real-time processing
     * @param ulawData - Base64 encoded μ-law audio data
     * @param targetSampleRate - Target sample rate (default: 24000)
     * @returns Promise<string> - Base64 encoded PCM16 audio data
     */
    static convertUlawToPcm16Base64Fast(ulawData: string, targetSampleRate?: number): Promise<string>;
    /**
     * Simple μ-law to PCM16 conversion without FFmpeg (fallback method)
     * @param ulawData - Base64 encoded μ-law audio data
     * @param targetSampleRate - Target sample rate (default: 24000)
     * @returns Promise<string> - Base64 encoded PCM16 audio data
     */
    static convertUlawToPcm16Base64Simple(ulawData: string, targetSampleRate?: number): Promise<string>;
    /**
     * Convert μ-law to PCM16 using simple algorithm (no FFmpeg)
     * @param ulawBuffer - μ-law audio buffer
     * @param targetSampleRate - Target sample rate
     * @returns Buffer - PCM16 audio buffer
     */
    private static ulawToPcm16;
    /**
     * Simple linear interpolation resampling for PCM16
     * @param pcmBuffer - Input PCM16 buffer
     * @param inputRate - Input sample rate
     * @param outputRate - Output sample rate
     * @returns Buffer - Resampled PCM16 buffer
     */
    private static resamplePcm16;
    /**
     * Gets the relative path from the uploads directory
     * @param absolutePath - The absolute path to the WAV file
     * @returns string - The relative path from uploads directory
     */
    static getRelativePath(absolutePath: string): string;
}
