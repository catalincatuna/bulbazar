import { Request, Response } from "express";
import AnalyticsService from "../services/AnalyticsService";
import { IUser } from "../models/User";

export default class AnalyticsController {

    public static async getStatsAnalytics(req: Request, res: Response): Promise<void> {
        try {
            let principal: IUser = req.principal;
            const startDate = req.query.startDate as string;
            const endDate = req.query.endDate as string;

            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }

            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;
            console.log("start", start);
            console.log("end", end);

            // For property-specific analytics, we need to get the userId first
            // This is a simplified approach - you might want to modify this based on your needs
            const analytics = await AnalyticsService.getUserVoipAnalytics(principal.id, end, start);

            res.json({
                analytics
            });
        } catch (error) {
            console.error('Error getting VoIP analytics:', error);
            res.status(500).json({ message: 'Failed to get VoIP analytics' });
        }
    }

    public static async getWebStatsAnalytics(req: Request, res: Response): Promise<void> {
        try {
            let principal: IUser = req.principal;
            const startDate = req.query.startDate as string;
            const endDate = req.query.endDate as string;

            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }

            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;

            // For property-specific analytics, we need to get the userId first
            // This is a simplified approach - you might want to modify this based on your needs
            const analytics = await AnalyticsService.getUserWebAnalytics(principal.id, end, start);

            res.json({
                analytics
            });
        } catch (error) {
            console.error('Error getting Web analytics:', error);
            res.status(500).json({ message: 'Failed to get Web analytics' });
        }
    }

    public static async getUserVoipChartData(req: Request, res: Response): Promise<void> {
        try {
            let principal: IUser = req.principal;
            const startDate = req.query.startDate as string;
            const endDate = req.query.endDate as string;

            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }

            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;

            const analytics = await AnalyticsService.getUserVoipChartData(principal.id, end, start);
            console.log("analytics", analytics);

            res.json({
                analytics
            });
        } catch (error) {
            console.error('Error getting VoIP analytics:', error);
            res.status(500).json({ message: 'Failed to get VoIP analytics' });
        }
    }

    public static async getUserWebChartData(req: Request, res: Response): Promise<void> {
        try {
            let principal: IUser = req.principal;
            const startDate = req.query.startDate as string;
            const endDate = req.query.endDate as string;

            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }

            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;

            const analytics = await AnalyticsService.getUserWebChartData(principal.id, end, start);

            res.json({
                analytics
            });
        } catch (error) {
            console.error('Error getting Web analytics:', error);
            res.status(500).json({ message: 'Failed to get Web analytics' });
        }
    }

    public static async getUserVoipSessions(req: Request, res: Response): Promise<void> {
        try {
            let principal: IUser = req.principal;
            const startDate = req.query.startDate as string;
            const endDate = req.query.endDate as string;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;
            console.log("page", page);
            console.log("limit", limit);

            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }

            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;
            const sessions = await AnalyticsService.getUserVoipSessions(principal.id, end, start, page, limit);
            res.json(sessions);
        } catch (error) {
            console.error('Error getting property transcripts:', error);
            res.status(500).json({ message: 'Failed to get property transcripts' });
        }
    }

    public static async getUserVoipTranscriptData(req: Request, res: Response): Promise<void> {
        try {
            const sessionId = req.query.id as string;

            const transcript = await AnalyticsService.getUserVoipTranscriptData(sessionId);
            res.json(transcript);
        } catch (error) {
            console.error('Error getting property transcript:', error);
            res.status(500).json({ message: 'Failed to get property transcript' });
        }
    }

    public static async getUserWebTranscripts(req: Request, res: Response): Promise<void> {
        try {
            let principal: IUser = req.principal;
            const startDate = req.query.startDate as string;
            const endDate = req.query.endDate as string;

            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }

            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;
            const transcripts = await AnalyticsService.getUserWebSessions(principal.id, end, start);
            res.json(transcripts);
        } catch (error) {
            console.error('Error getting user transcripts:', error);
            res.status(500).json({ message: 'Failed to get user transcripts' });
        }
    }
}
