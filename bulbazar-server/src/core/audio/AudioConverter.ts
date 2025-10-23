import * as fs from 'fs';
import * as path from 'path';
import ffmpeg from 'fluent-ffmpeg';
import { v4 as uuidv4 } from 'uuid';
import ffmpegStatic from 'ffmpeg-static';
import { spawn } from 'child_process';

export class AudioConverter {
    private static readonly UPLOADS_DIR = path.join(process.cwd(), 'uploads');
    private static readonly AUDIO_DIR = path.join(this.UPLOADS_DIR, 'audio');

    /**
     * Ensures the audio directory exists
     */
    private static ensureAudioDirectory(): void {
        if (!fs.existsSync(this.AUDIO_DIR)) {
            fs.mkdirSync(this.AUDIO_DIR, { recursive: true });
        }
    }

    /**
     * Converts μ-law audio data to WAV and saves it to disk
     * @param ulawData - Base64 encoded μ-law audio data
     * @param filename - Optional filename, will generate UUID if not provided
     * @returns Promise<string> - The path to the saved WAV file
     */
    static async convertUlawToWav(ulawData: string, filename?: string): Promise<string> {
        this.ensureAudioDirectory();

        const fileId = filename || uuidv4();
        const tempUlawPath = path.join(this.AUDIO_DIR, `${fileId}.ulaw`);
        const outputWavPath = path.join(this.AUDIO_DIR, `${fileId}.wav`);

        try {
            // Decode base64 and write to temporary ulaw file
            const audioBuffer = Buffer.from(ulawData, 'base64');
            fs.writeFileSync(tempUlawPath, audioBuffer);

            // Convert ulaw to WAV using ffmpeg
            await new Promise<void>((resolve, reject) => {
                ffmpeg()
                    .setFfmpegPath(ffmpegStatic!)
                    .input(tempUlawPath)
                    .inputFormat('mulaw') // μ-law format
                    .inputOptions([
                        '-ar', '8000',  // 8 kHz sample rate
                        '-ac', '1'      // mono
                    ])
                    .audioCodec('pcm_s16le') // 16-bit PCM
                    .audioFrequency(8000) // 8 kHz output
                    .audioChannels(1) // mono output
                    .output(outputWavPath)
                    .on('end', () => {
                        console.log(`Audio conversion completed: ${outputWavPath}`);
                        resolve();
                    })
                    .on('error', (err: any) => {
                        console.error('FFmpeg error:', err);
                        reject(err);
                    })
                    .run();
            });

            // Clean up temporary ulaw file
            fs.unlinkSync(tempUlawPath);

            return outputWavPath;
        } catch (error) {
            // Clean up temporary file if it exists
            if (fs.existsSync(tempUlawPath)) {
                fs.unlinkSync(tempUlawPath);
            }
            throw new Error(`Failed to convert audio: ${error}`);
        }
    }

    /**
     * Converts multiple μ-law audio chunks to a single WAV file
     * @param ulawChunks - Array of base64 encoded μ-law audio chunks
     * @param filename - Optional filename, will generate UUID if not provided
     * @returns Promise<string> - The path to the saved WAV file
     */
    static async convertUlawChunksToWav(ulawChunks: string[], filename?: string): Promise<string> {
        this.ensureAudioDirectory();

        const fileId = filename || uuidv4();
        const tempUlawPath = path.join(this.AUDIO_DIR, `${fileId}.ulaw`);
        const outputWavPath = path.join(this.AUDIO_DIR, `${fileId}.wav`);

        try {
            // Combine all chunks into a single buffer
            const combinedBuffer = Buffer.concat(
                ulawChunks.map(chunk => Buffer.from(chunk, 'base64'))
            );

            // Write combined buffer to temporary ulaw file
            fs.writeFileSync(tempUlawPath, combinedBuffer);

            // Convert ulaw to WAV using ffmpeg
            await new Promise<void>((resolve, reject) => {
                ffmpeg()
                    .setFfmpegPath(ffmpegStatic!)
                    .input(tempUlawPath)
                    .inputFormat('mulaw') // μ-law format
                    .inputOptions([
                        '-ar', '8000',  // 8 kHz sample rate
                        '-ac', '1'      // mono
                    ])
                    .audioCodec('pcm_s16le') // 16-bit PCM
                    .audioFrequency(8000) // 8 kHz output
                    .audioChannels(1) // mono output
                    .output(outputWavPath)
                    .on('end', () => {
                        console.log(`Audio conversion completed: ${outputWavPath}`);
                        resolve();
                    })
                    .on('error', (err: any) => {
                        console.error('FFmpeg error:', err);
                        reject(err);
                    })
                    .run();
            });

            // Clean up temporary ulaw file
            fs.unlinkSync(tempUlawPath);

            return outputWavPath;
        } catch (error) {
            // Clean up temporary file if it exists
            if (fs.existsSync(tempUlawPath)) {
                fs.unlinkSync(tempUlawPath);
            }
            throw new Error(`Failed to convert audio chunks: ${error}`);
        }
    }

    /**
     * Alternative method using raw PCM μ-law format
     * @param ulawData - Base64 encoded μ-law audio data
     * @param filename - Optional filename, will generate UUID if not provided
     * @returns Promise<string> - The path to the saved WAV file
     */
    static async convertUlawToWavRaw(ulawData: string, filename?: string): Promise<string> {
        this.ensureAudioDirectory();

        const fileId = filename || uuidv4();
        const tempUlawPath = path.join(this.AUDIO_DIR, `${fileId}.ulaw`);
        const outputWavPath = path.join(this.AUDIO_DIR, `${fileId}.wav`);

        try {
            // Decode base64 and write to temporary ulaw file
            const audioBuffer = Buffer.from(ulawData, 'base64');
            fs.writeFileSync(tempUlawPath, audioBuffer);

            // Convert ulaw to WAV using ffmpeg with raw format
            await new Promise<void>((resolve, reject) => {
                ffmpeg()
                    .setFfmpegPath(ffmpegStatic!)
                    .input(tempUlawPath)
                    .inputFormat('f32le') // Try different input format
                    .inputOptions([
                        '-ar', '8000',  // 8 kHz sample rate
                        '-ac', '1',     // mono
                        '-f', 'mulaw'   // force mulaw format
                    ])
                    .audioCodec('pcm_s16le') // 16-bit PCM
                    .audioFrequency(8000) // 8 kHz output
                    .audioChannels(1) // mono output
                    .output(outputWavPath)
                    .on('end', () => {
                        console.log(`Audio conversion completed: ${outputWavPath}`);
                        resolve();
                    })
                    .on('error', (err: any) => {
                        console.error('FFmpeg error:', err);
                        reject(err);
                    })
                    .run();
            });

            // Clean up temporary ulaw file
            fs.unlinkSync(tempUlawPath);

            return outputWavPath;
        } catch (error) {
            // Clean up temporary file if it exists
            if (fs.existsSync(tempUlawPath)) {
                fs.unlinkSync(tempUlawPath);
            }
            throw new Error(`Failed to convert audio: ${error}`);
        }
    }

    /**
     * Converts μ-law audio data to high-quality 24kHz PCM WAV with enhancement
     * @param ulawData - Base64 encoded μ-law audio data
     * @param filename - Optional filename, will generate UUID if not provided
     * @param options - Enhancement options
     * @returns Promise<string> - The path to the saved WAV file
     */
    static async convertUlawToEnhancedWav(
        ulawData: string,
        filename?: string,
        options: {
            sampleRate?: number;
            enableNoiseReduction?: boolean;
            enableUpsampling?: boolean;
            enableNormalization?: boolean;
        } = {}
    ): Promise<string> {
        this.ensureAudioDirectory();

        const {
            sampleRate = 24000,
            enableNoiseReduction = true,
            enableUpsampling = true,
            enableNormalization = true
        } = options;

        const fileId = filename || uuidv4();
        const tempUlawPath = path.join(this.AUDIO_DIR, `${fileId}.ulaw`);
        const tempWavPath = path.join(this.AUDIO_DIR, `${fileId}_temp.wav`);
        const outputWavPath = path.join(this.AUDIO_DIR, `${fileId}.wav`);

        try {
            // Decode base64 and write to temporary ulaw file
            const audioBuffer = Buffer.from(ulawData, 'base64');
            fs.writeFileSync(tempUlawPath, audioBuffer);

            // First convert to basic WAV
            await new Promise<void>((resolve, reject) => {
                ffmpeg()
                    .setFfmpegPath(ffmpegStatic!)
                    .input(tempUlawPath)
                    .inputFormat('mulaw')
                    .inputOptions(['-ar', '8000', '-ac', '1'])
                    .audioCodec('pcm_s16le')
                    .audioFrequency(8000)
                    .audioChannels(1)
                    .output(tempWavPath)
                    .on('end', () => resolve())
                    .on('error', (err: any) => reject(err))
                    .run();
            });

            // Apply enhancements
            await this.applyAudioEnhancements(tempWavPath, outputWavPath, {
                targetSampleRate: sampleRate,
                enableNoiseReduction,
                enableUpsampling,
                enableNormalization
            });

            // Clean up temporary files
            fs.unlinkSync(tempUlawPath);
            fs.unlinkSync(tempWavPath);

            return outputWavPath;
        } catch (error) {
            // Clean up temporary files if they exist
            [tempUlawPath, tempWavPath].forEach(file => {
                if (fs.existsSync(file)) {
                    fs.unlinkSync(file);
                }
            });
            throw new Error(`Failed to convert audio with enhancement: ${error}`);
        }
    }

    /**
     * Converts multiple μ-law audio chunks to a single enhanced 24kHz WAV file
     * @param ulawChunks - Array of base64 encoded μ-law audio chunks
     * @param filename - Optional filename, will generate UUID if not provided
     * @param options - Enhancement options
     * @returns Promise<string> - The path to the saved WAV file
     */
    static async convertUlawChunksToEnhancedWav(
        ulawChunks: string[],
        filename?: string,
        options: {
            sampleRate?: number;
            enableNoiseReduction?: boolean;
            enableUpsampling?: boolean;
            enableNormalization?: boolean;
        } = {}
    ): Promise<string> {
        this.ensureAudioDirectory();

        const {
            sampleRate = 24000,
            enableNoiseReduction = true,
            enableUpsampling = true,
            enableNormalization = true
        } = options;

        const fileId = filename || uuidv4();
        const tempUlawPath = path.join(this.AUDIO_DIR, `${fileId}.ulaw`);
        const tempWavPath = path.join(this.AUDIO_DIR, `${fileId}_temp.wav`);
        const outputWavPath = path.join(this.AUDIO_DIR, `${fileId}.wav`);

        try {
            // Combine all chunks into a single buffer
            const combinedBuffer = Buffer.concat(
                ulawChunks.map(chunk => Buffer.from(chunk, 'base64'))
            );

            // Write combined buffer to temporary ulaw file
            fs.writeFileSync(tempUlawPath, combinedBuffer);

            // First convert to basic WAV
            await new Promise<void>((resolve, reject) => {
                ffmpeg()
                    .setFfmpegPath(ffmpegStatic!)
                    .input(tempUlawPath)
                    .inputFormat('mulaw')
                    .inputOptions(['-ar', '8000', '-ac', '1'])
                    .audioCodec('pcm_s16le')
                    .audioFrequency(8000)
                    .audioChannels(1)
                    .output(tempWavPath)
                    .on('end', () => resolve())
                    .on('error', (err: any) => reject(err))
                    .run();
            });

            // Apply enhancements
            await this.applyAudioEnhancements(tempWavPath, outputWavPath, {
                targetSampleRate: sampleRate,
                enableNoiseReduction,
                enableUpsampling,
                enableNormalization
            });

            // Clean up temporary files
            fs.unlinkSync(tempUlawPath);
            fs.unlinkSync(tempWavPath);

            return outputWavPath;
        } catch (error) {
            // Clean up temporary files if they exist
            [tempUlawPath, tempWavPath].forEach(file => {
                if (fs.existsSync(file)) {
                    fs.unlinkSync(file);
                }
            });
            throw new Error(`Failed to convert audio chunks with enhancement: ${error}`);
        }
    }

    /**
     * Applies audio enhancements using FFmpeg filters
     * @param inputPath - Path to input WAV file
     * @param outputPath - Path to output enhanced WAV file
     * @param options - Enhancement options
     */
    private static async applyAudioEnhancements(
        inputPath: string,
        outputPath: string,
        options: {
            targetSampleRate: number;
            enableNoiseReduction: boolean;
            enableUpsampling: boolean;
            enableNormalization: boolean;
        }
    ): Promise<void> {
        const { targetSampleRate, enableNoiseReduction, enableUpsampling, enableNormalization } = options;

        return new Promise<void>((resolve, reject) => {
            let ffmpegCommand = ffmpeg(inputPath)
                .setFfmpegPath(ffmpegStatic!)
                .audioCodec('pcm_s24le') // 24-bit PCM for better quality
                .audioFrequency(targetSampleRate)
                .audioChannels(1);

            // Build filter chain
            const filters: string[] = [];

            // Upsampling filter (if enabled and target rate is higher than 8kHz)
            if (enableUpsampling && targetSampleRate > 8000) {
                filters.push(`aresample=${targetSampleRate}`);
            }

            // Noise reduction filter
            if (enableNoiseReduction) {
                // Use highpass filter to remove low-frequency noise
                filters.push('highpass=f=80');
                // Use lowpass filter to remove high-frequency noise
                filters.push('lowpass=f=3400');
            }

            // Normalization filter
            if (enableNormalization) {
                filters.push('loudnorm');
            }

            // Apply filters if any
            if (filters.length > 0) {
                ffmpegCommand = ffmpegCommand.audioFilters(filters);
            }

            ffmpegCommand
                .output(outputPath)
                .on('end', () => {
                    console.log(`Audio enhancement completed: ${outputPath}`);
                    resolve();
                })
                .on('error', (err: any) => {
                    console.error('FFmpeg enhancement error:', err);
                    reject(err);
                })
                .run();
        });
    }

    /**
     * Simple noise reduction using basic audio filters
     * @param inputPath - Path to input WAV file
     * @param outputPath - Path to output WAV file
     */
    private static async applyBasicNoiseReduction(inputPath: string, outputPath: string): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            ffmpeg(inputPath)
                .setFfmpegPath(ffmpegStatic!)
                .audioFilters([
                    'highpass=f=80',      // Remove low-frequency noise
                    'lowpass=f=3400',     // Remove high-frequency noise
                    'compand=.3|.3:1|1:-90/-60|-60/-40|-40/-30|-30/-20|-20/-10:.1', // Dynamic range compression
                    'loudnorm'            // Normalize audio levels
                ])
                .audioCodec('pcm_s24le')
                .audioFrequency(24000)
                .audioChannels(1)
                .output(outputPath)
                .on('end', () => resolve())
                .on('error', (err: any) => reject(err))
                .run();
        });
    }

    /**
     * Converts μ-law audio data to PCM16 format for OpenAI WebSocket (in-memory)
     * @param ulawData - Base64 encoded μ-law audio data
     * @param targetSampleRate - Target sample rate (default: 24000)
     * @returns Promise<Buffer> - PCM16 audio buffer
     */
    static async convertUlawToPcm16(ulawData: string, targetSampleRate: number = 24000): Promise<Buffer> {
        return new Promise<Buffer>((resolve, reject) => {
            const ulawBuffer = Buffer.from(ulawData, 'base64');

            // FFmpeg command for in-memory conversion
            const args = [
                '-f', 'mulaw',           // Input format: μ-law
                '-ar', '8000',           // Input sample rate: 8kHz
                '-ac', '1',              // Input channels: mono
                '-i', 'pipe:0',          // Input from stdin
                '-f', 's16le',           // Output format: 16-bit PCM
                '-ar', targetSampleRate.toString(), // Output sample rate
                '-ac', '1',              // Output channels: mono
                'pipe:1'                 // Output to stdout
            ];

            const ffmpegProcess = spawn(ffmpegStatic!, args);
            const chunks: Buffer[] = [];
            let errorOutput = '';

            ffmpegProcess.stdout.on('data', (chunk: Buffer) => {
                chunks.push(chunk);
            });

            ffmpegProcess.stderr.on('data', (chunk: Buffer) => {
                errorOutput += chunk.toString();
            });

            ffmpegProcess.on('close', (code: number) => {
                if (code === 0) {
                    const pcmBuffer = Buffer.concat(chunks);
                    resolve(pcmBuffer);
                } else {
                    reject(new Error(`FFmpeg process exited with code ${code}: ${errorOutput}`));
                }
            });

            ffmpegProcess.on('error', (err: Error) => {
                reject(new Error(`Failed to start FFmpeg process: ${err.message}`));
            });

            // Write the μ-law data to FFmpeg's stdin
            ffmpegProcess.stdin.write(ulawBuffer);
            ffmpegProcess.stdin.end();
        });
    }

    /**
     * Converts μ-law audio data to base64 encoded PCM16 for OpenAI WebSocket
     * @param ulawData - Base64 encoded μ-law audio data
     * @param targetSampleRate - Target sample rate (default: 24000)
     * @returns Promise<string> - Base64 encoded PCM16 audio data
     */
    static async convertUlawToPcm16Base64(ulawData: string, targetSampleRate: number = 24000): Promise<string> {
        const pcmBuffer = await this.convertUlawToPcm16(ulawData, targetSampleRate);
        return pcmBuffer.toString('base64');
    }

    /**
     * Fast in-memory conversion of μ-law to PCM16 for real-time processing
     * @param ulawData - Base64 encoded μ-law audio data
     * @param targetSampleRate - Target sample rate (default: 24000)
     * @returns Promise<string> - Base64 encoded PCM16 audio data
     */
    static async convertUlawToPcm16Base64Fast(ulawData: string, targetSampleRate: number = 24000): Promise<string> {
        return new Promise<string>((resolve, reject) => {
            const ulawBuffer = Buffer.from(ulawData, 'base64');

            // FFmpeg command for in-memory conversion
            const args = [
                '-f', 'mulaw',           // Input format: μ-law
                '-ar', '8000',           // Input sample rate: 8kHz
                '-ac', '1',              // Input channels: mono
                '-i', 'pipe:0',          // Input from stdin
                '-f', 's16le',           // Output format: 16-bit PCM
                '-ar', targetSampleRate.toString(), // Output sample rate
                '-ac', '1',              // Output channels: mono
                'pipe:1'                 // Output to stdout
            ];

            const ffmpegProcess = spawn(ffmpegStatic!, args);
            const chunks: Buffer[] = [];
            let errorOutput = '';

            ffmpegProcess.stdout.on('data', (chunk: Buffer) => {
                chunks.push(chunk);
            });

            ffmpegProcess.stderr.on('data', (chunk: Buffer) => {
                errorOutput += chunk.toString();
            });

            ffmpegProcess.on('close', (code: number) => {
                if (code === 0) {
                    const pcmBuffer = Buffer.concat(chunks);
                    const base64Result = pcmBuffer.toString('base64');
                    resolve(base64Result);
                } else {
                    reject(new Error(`FFmpeg process exited with code ${code}: ${errorOutput}`));
                }
            });

            ffmpegProcess.on('error', (err: Error) => {
                reject(new Error(`Failed to start FFmpeg process: ${err.message}`));
            });

            // Write the μ-law data to FFmpeg's stdin
            ffmpegProcess.stdin.write(ulawBuffer);
            ffmpegProcess.stdin.end();
        });
    }

    /**
     * Simple μ-law to PCM16 conversion without FFmpeg (fallback method)
     * @param ulawData - Base64 encoded μ-law audio data
     * @param targetSampleRate - Target sample rate (default: 24000)
     * @returns Promise<string> - Base64 encoded PCM16 audio data
     */
    static async convertUlawToPcm16Base64Simple(ulawData: string, targetSampleRate: number = 24000): Promise<string> {
        try {
            const ulawBuffer = Buffer.from(ulawData, 'base64');

            // Simple μ-law to PCM16 conversion
            const pcm16Buffer = this.ulawToPcm16(ulawBuffer, targetSampleRate);

            return pcm16Buffer.toString('base64');
        } catch (error) {
            throw new Error(`Simple conversion failed: ${error}`);
        }
    }

    /**
     * Convert μ-law to PCM16 using simple algorithm (no FFmpeg)
     * @param ulawBuffer - μ-law audio buffer
     * @param targetSampleRate - Target sample rate
     * @returns Buffer - PCM16 audio buffer
     */
    private static ulawToPcm16(ulawBuffer: Buffer, targetSampleRate: number): Buffer {
        // μ-law to linear PCM conversion table
        const ulawToLinear = [
            -32124, -31100, -30076, -29052, -28028, -27004, -25980, -24956,
            -23932, -22908, -21884, -20860, -19836, -18812, -17788, -16764,
            -15996, -15484, -14972, -14460, -13948, -13436, -12924, -12412,
            -11900, -11388, -10876, -10364, -9852, -9340, -8828, -8316,
            -7932, -7676, -7420, -7164, -6908, -6652, -6396, -6140,
            -5884, -5628, -5372, -5116, -4860, -4604, -4348, -4092,
            -3900, -3772, -3644, -3516, -3388, -3260, -3132, -3004,
            -2876, -2748, -2620, -2492, -2364, -2236, -2108, -1980,
            -1884, -1820, -1756, -1692, -1628, -1564, -1500, -1436,
            -1372, -1308, -1244, -1180, -1116, -1052, -988, -924,
            -876, -844, -812, -780, -748, -716, -684, -652,
            -620, -588, -556, -524, -492, -460, -428, -396,
            -372, -356, -340, -324, -308, -292, -276, -260,
            -244, -228, -212, -196, -180, -164, -148, -132,
            -120, -112, -104, -96, -88, -80, -72, -64,
            -56, -48, -40, -32, -24, -16, -8, 0,
            32124, 31100, 30076, 29052, 28028, 27004, 25980, 24956,
            23932, 22908, 21884, 20860, 19836, 18812, 17788, 16764,
            15996, 15484, 14972, 14460, 13948, 13436, 12924, 12412,
            11900, 11388, 10876, 10364, 9852, 9340, 8828, 8316,
            7932, 7676, 7420, 7164, 6908, 6652, 6396, 6140,
            5884, 5628, 5372, 5116, 4860, 4604, 4348, 4092,
            3900, 3772, 3644, 3516, 3388, 3260, 3132, 3004,
            2876, 2748, 2620, 2492, 2364, 2236, 2108, 1980,
            1884, 1820, 1756, 1692, 1628, 1564, 1500, 1436,
            1372, 1308, 1244, 1180, 1116, 1052, 988, 924,
            876, 844, 812, 780, 748, 716, 684, 652,
            620, 588, 556, 524, 492, 460, 428, 396,
            372, 356, 340, 324, 308, 292, 276, 260,
            244, 228, 212, 196, 180, 164, 148, 132,
            120, 112, 104, 96, 88, 80, 72, 64,
            56, 48, 40, 32, 24, 16, 8, 0
        ];

        // Convert μ-law to linear PCM
        const pcm16Buffer = Buffer.alloc(ulawBuffer.length * 2); // 16-bit = 2 bytes per sample

        for (let i = 0; i < ulawBuffer.length; i++) {
            const ulawValue = ulawBuffer[i];
            const pcmValue = ulawToLinear[ulawValue];

            // Convert to little-endian 16-bit PCM
            pcm16Buffer.writeInt16LE(pcmValue, i * 2);
        }

        // If target sample rate is different from 8kHz, we need to resample
        if (targetSampleRate !== 8000) {
            return this.resamplePcm16(pcm16Buffer, 8000, targetSampleRate);
        }

        return pcm16Buffer;
    }

    /**
     * Simple linear interpolation resampling for PCM16
     * @param pcmBuffer - Input PCM16 buffer
     * @param inputRate - Input sample rate
     * @param outputRate - Output sample rate
     * @returns Buffer - Resampled PCM16 buffer
     */
    private static resamplePcm16(pcmBuffer: Buffer, inputRate: number, outputRate: number): Buffer {
        const ratio = outputRate / inputRate;
        const outputLength = Math.floor(pcmBuffer.length / 2 * ratio) * 2; // Ensure even number of bytes
        const outputBuffer = Buffer.alloc(outputLength);

        for (let i = 0; i < outputLength; i += 2) {
            const inputIndex = (i / 2) / ratio * 2;
            const inputIndexFloor = Math.floor(inputIndex / 2) * 2;
            const inputIndexCeil = Math.min(inputIndexFloor + 2, pcmBuffer.length - 2); // Ensure we don't go out of bounds

            // Linear interpolation
            const fraction = (inputIndex - inputIndexFloor) / 2;
            const sample1 = pcmBuffer.readInt16LE(inputIndexFloor);
            const sample2 = pcmBuffer.readInt16LE(inputIndexCeil);
            const interpolatedSample = Math.round(sample1 + (sample2 - sample1) * fraction);

            outputBuffer.writeInt16LE(interpolatedSample, i);
        }

        return outputBuffer;
    }

    /**
     * Gets the relative path from the uploads directory
     * @param absolutePath - The absolute path to the WAV file
     * @returns string - The relative path from uploads directory
     */
    static getRelativePath(absolutePath: string): string {
        return path.relative(this.UPLOADS_DIR, absolutePath);
    }
}
