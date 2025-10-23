"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioEnhancementController = void 0;
const AudioEnhancementService_1 = require("../services/AudioEnhancementService");
class AudioEnhancementController {
    /**
     * Enhance audio file
     */
    static async enhanceAudio(req, res) {
        try {
            const file = req.file;
            if (!file) {
                res.status(400).json({
                    error: 'No audio file provided',
                    message: 'Please upload a WAV audio file'
                });
                return;
            }
            // Validate file format
            if (!AudioEnhancementService_1.AudioEnhancementService.isValidWavFile(file.originalname, file.mimetype)) {
                res.status(400).json({
                    error: 'Invalid file format',
                    message: 'Only WAV files are supported'
                });
                return;
            }
            // Debug: Log raw request body
            console.log('Raw request body:', req.body);
            // Parse options
            const library = (req.body.library || 'deepfilternet');
            const noiseReduction = parseFloat(req.body.noiseReduction) || 70;
            const gain = parseFloat(req.body.gain) || 0;
            const normalization = req.body.normalization === 'true' || req.body.normalization === true;
            const voiceClarity = parseFloat(req.body.voiceClarity) || 70;
            const voicePresence = parseFloat(req.body.voicePresence) || 60;
            const deReverb = req.body.deReverb === 'true' || req.body.deReverb === true;
            // Validate library
            const validLibraries = [
                'deepfilternet',
                'torchaudio',
                'universal-speech-enhancement',
                'tennuate'
            ];
            if (!validLibraries.includes(library)) {
                res.status(400).json({
                    error: 'Invalid library',
                    message: `Library must be one of: ${validLibraries.join(', ')}`
                });
                return;
            }
            // Validate parameters
            if (noiseReduction < 0 || noiseReduction > 100) {
                res.status(400).json({
                    error: 'Invalid noise reduction value',
                    message: 'Noise reduction must be between 0 and 100'
                });
                return;
            }
            if (gain < -20 || gain > 20) {
                res.status(400).json({
                    error: 'Invalid gain value',
                    message: 'Gain must be between -20 and 20 dB'
                });
                return;
            }
            console.log('Enhancing audio with options:', {
                library,
                noiseReduction,
                gain,
                normalization,
                voiceClarity,
                voicePresence,
                deReverb,
                fileSize: file.size,
                filename: file.originalname
            });
            // Enhance audio
            const enhancedBuffer = await AudioEnhancementService_1.AudioEnhancementService.enhanceAudio(file.buffer, {
                library,
                noiseReduction,
                gain,
                normalization,
                voiceClarity,
                voicePresence,
                deReverb
            });
            // Send enhanced audio
            res.set({
                'Content-Type': 'audio/wav',
                'Content-Disposition': `attachment; filename="enhanced_${file.originalname}"`,
                'Content-Length': enhancedBuffer.length.toString()
            });
            res.send(enhancedBuffer);
        }
        catch (error) {
            console.error('Error in audio enhancement controller:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({
                error: 'Audio enhancement failed',
                message: errorMessage,
                details: 'Please check if Python and required libraries are installed on the server'
            });
        }
    }
    /**
     * Get available libraries and their status
     */
    static async getLibrariesStatus(req, res) {
        try {
            const libraries = [
                {
                    id: 'deepfilternet',
                    name: 'DeepFilterNet',
                    description: 'Deep learning-based noise suppression, excellent for real-world noise',
                    recommended: true
                },
                {
                    id: 'torchaudio',
                    name: 'TorchAudio',
                    description: 'PyTorch-based audio processing with spectral noise reduction',
                    recommended: true
                },
                {
                    id: 'universal-speech-enhancement',
                    name: 'Universal Speech Enhancement',
                    description: 'Pre-trained model from SpeechBrain for speech enhancement',
                    recommended: false
                },
                {
                    id: 'tennuate',
                    name: 'TENNuate',
                    description: 'Advanced spectral processing optimized for telephone audio',
                    recommended: true
                }
            ];
            res.json({ libraries });
        }
        catch (error) {
            console.error('Error getting libraries status:', error);
            res.status(500).json({
                error: 'Failed to get libraries status',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
}
exports.AudioEnhancementController = AudioEnhancementController;
