import { Request, Response } from 'express';
export declare class AudioEnhancementController {
    /**
     * Enhance audio file
     */
    static enhanceAudio(req: Request, res: Response): Promise<void>;
    /**
     * Get available libraries and their status
     */
    static getLibrariesStatus(req: Request, res: Response): Promise<void>;
}
