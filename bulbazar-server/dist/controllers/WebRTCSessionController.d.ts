import { Request, Response } from "express";
export declare class WebRTCSessionController {
    static useVision(req: Request, res: Response): Promise<void>;
    static createWebrtcSession(req: Request, res: Response): Promise<void>;
    static setSessionStarted(req: Request, res: Response): Promise<void>;
    static setSessionClosed(req: Request, res: Response): Promise<void>;
    static setSessionProgress(req: Request, res: Response): Promise<void>;
    static setSessionMessages(req: Request, res: Response): Promise<void>;
}
