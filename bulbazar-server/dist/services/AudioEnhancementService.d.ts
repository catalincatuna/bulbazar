export type AudioEnhancementLibrary = 'deepfilternet' | 'torchaudio' | 'universal-speech-enhancement' | 'tennuate';
export interface AudioEnhancementOptions {
    library: AudioEnhancementLibrary;
    noiseReduction: number;
    gain: number;
    normalization: boolean;
    voiceClarity: number;
    voicePresence: number;
    deReverb: boolean;
}
export declare class AudioEnhancementService {
    private static readonly SCRIPTS_DIR;
    private static readonly TEMP_DIR;
    private static readonly LIBRARY_SCRIPTS;
    /**
     * Ensure temporary directory exists
     */
    private static ensureTempDir;
    /**
     * Clean up temporary files
     */
    private static cleanupFile;
    /**
     * Get the Python command based on the OS
     */
    private static getPythonCommand;
    /**
     * Execute Python script for audio enhancement
     */
    private static executePythonScript;
    /**
     * Enhance audio file using specified library
     */
    static enhanceAudio(audioBuffer: Buffer, options: AudioEnhancementOptions): Promise<Buffer>;
    /**
     * Validate audio file format
     */
    static isValidWavFile(filename: string, mimetype?: string): boolean;
}
