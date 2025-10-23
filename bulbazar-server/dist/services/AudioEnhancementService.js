"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioEnhancementService = void 0;
const child_process_1 = require("child_process");
const path = __importStar(require("path"));
const fs = __importStar(require("fs/promises"));
const uuid_1 = require("uuid");
class AudioEnhancementService {
    /**
     * Ensure temporary directory exists
     */
    static async ensureTempDir() {
        try {
            await fs.mkdir(this.TEMP_DIR, { recursive: true });
        }
        catch (error) {
            console.error('Error creating temp directory:', error);
        }
    }
    /**
     * Clean up temporary files
     */
    static async cleanupFile(filePath) {
        try {
            await fs.unlink(filePath);
        }
        catch (error) {
            // Ignore file not found errors (file may not have been created)
            if (error.code !== 'ENOENT') {
                console.error(`Error cleaning up file ${filePath}:`, error);
            }
        }
    }
    /**
     * Get the Python command based on the OS
     */
    static getPythonCommand() {
        // On Windows, use 'python', on Unix-like systems, prefer 'python3'
        return process.platform === 'win32' ? 'python' : 'python3';
    }
    /**
     * Execute Python script for audio enhancement
     */
    static async executePythonScript(scriptName, inputPath, outputPath, options) {
        return new Promise((resolve, reject) => {
            const scriptPath = path.join(this.SCRIPTS_DIR, scriptName);
            const pythonCmd = this.getPythonCommand();
            const args = [
                scriptPath,
                inputPath,
                outputPath,
                '--noise-reduction', options.noiseReduction.toString(),
                '--gain', options.gain.toString(),
                '--voice-clarity', options.voiceClarity.toString(),
                '--voice-presence', options.voicePresence.toString()
            ];
            if (options.normalization) {
                args.push('--normalization');
            }
            if (options.deReverb) {
                args.push('--de-reverb');
            }
            console.log('Executing Python script:', pythonCmd);
            console.log('Arguments:', args.join(' '));
            console.log('Full command would be:', `${pythonCmd} ${args.join(' ')}`);
            const pythonProcess = (0, child_process_1.spawn)(pythonCmd, args, {
                stdio: ['pipe', 'pipe', 'pipe']
            });
            let stdout = '';
            let stderr = '';
            pythonProcess.stdout.on('data', (data) => {
                stdout += data.toString();
                console.log('Python stdout:', data.toString());
            });
            pythonProcess.stderr.on('data', (data) => {
                stderr += data.toString();
                console.error('Python stderr:', data.toString());
            });
            pythonProcess.on('close', (code) => {
                if (code === 0) {
                    console.log('Python script executed successfully');
                    resolve();
                }
                else {
                    console.error('Python script failed with code:', code);
                    console.error('stderr:', stderr);
                    reject(new Error(`Audio enhancement failed: ${stderr || 'Unknown error'}`));
                }
            });
            pythonProcess.on('error', (error) => {
                console.error('Failed to start Python process:', error);
                reject(new Error(`Failed to start audio enhancement: ${error.message}`));
            });
            // Set timeout (5 minutes)
            setTimeout(() => {
                pythonProcess.kill();
                reject(new Error('Audio enhancement timed out'));
            }, 5 * 60 * 1000);
        });
    }
    /**
     * Enhance audio file using specified library
     */
    static async enhanceAudio(audioBuffer, options) {
        await this.ensureTempDir();
        const requestId = (0, uuid_1.v4)();
        const inputPath = path.join(this.TEMP_DIR, `input_${requestId}.wav`);
        const outputPath = path.join(this.TEMP_DIR, `output_${requestId}.wav`);
        try {
            // Write input file
            await fs.writeFile(inputPath, audioBuffer);
            console.log('Input file written:', inputPath);
            // Get script name for the selected library
            const scriptName = this.LIBRARY_SCRIPTS[options.library];
            if (!scriptName) {
                throw new Error(`Unsupported library: ${options.library}`);
            }
            // Execute enhancement script
            await this.executePythonScript(scriptName, inputPath, outputPath, options);
            // Read enhanced audio
            const enhancedBuffer = await fs.readFile(outputPath);
            console.log('Enhanced audio read:', outputPath);
            return enhancedBuffer;
        }
        catch (error) {
            console.error('Error in audio enhancement:', error);
            throw error;
        }
        finally {
            // Clean up temporary files
            await this.cleanupFile(inputPath);
            await this.cleanupFile(outputPath);
        }
    }
    /**
     * Validate audio file format
     */
    static isValidWavFile(filename, mimetype) {
        const validExtensions = ['.wav', '.wave'];
        const validMimeTypes = ['audio/wav', 'audio/wave', 'audio/x-wav'];
        const hasValidExtension = validExtensions.some(ext => filename.toLowerCase().endsWith(ext));
        const hasValidMimetype = !mimetype || validMimeTypes.includes(mimetype.toLowerCase());
        return hasValidExtension && hasValidMimetype;
    }
}
exports.AudioEnhancementService = AudioEnhancementService;
AudioEnhancementService.SCRIPTS_DIR = path.join(__dirname, '../scripts/audio-enhancement');
AudioEnhancementService.TEMP_DIR = path.join(__dirname, '../../uploads/audio-enhancement');
AudioEnhancementService.LIBRARY_SCRIPTS = {
    'deepfilternet': 'deepfilternet_enhance.py',
    'torchaudio': 'torchaudio_enhance.py',
    'universal-speech-enhancement': 'universal_speech_enhance.py',
    'tennuate': 'tennuate_enhance.py'
};
