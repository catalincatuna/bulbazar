import { Request, Response } from "express";
export default class AnalyticsController {
    static getStatsAnalytics(req: Request, res: Response): Promise<void>;
    static getWebStatsAnalytics(req: Request, res: Response): Promise<void>;
    static getUserVoipChartData(req: Request, res: Response): Promise<void>;
    static getUserWebChartData(req: Request, res: Response): Promise<void>;
    static getUserVoipSessions(req: Request, res: Response): Promise<void>;
    static getUserVoipTranscriptData(req: Request, res: Response): Promise<void>;
    static getUserWebTranscripts(req: Request, res: Response): Promise<void>;
}
