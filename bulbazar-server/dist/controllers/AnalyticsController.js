"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AnalyticsService_1 = __importDefault(require("../services/AnalyticsService"));
class AnalyticsController {
    static async getStatsAnalytics(req, res) {
        try {
            let principal = req.principal;
            const startDate = req.query.startDate;
            const endDate = req.query.endDate;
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
            const analytics = await AnalyticsService_1.default.getUserVoipAnalytics(principal.id, end, start);
            res.json({
                analytics
            });
        }
        catch (error) {
            console.error('Error getting VoIP analytics:', error);
            res.status(500).json({ message: 'Failed to get VoIP analytics' });
        }
    }
    static async getWebStatsAnalytics(req, res) {
        try {
            let principal = req.principal;
            const startDate = req.query.startDate;
            const endDate = req.query.endDate;
            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }
            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;
            // For property-specific analytics, we need to get the userId first
            // This is a simplified approach - you might want to modify this based on your needs
            const analytics = await AnalyticsService_1.default.getUserWebAnalytics(principal.id, end, start);
            res.json({
                analytics
            });
        }
        catch (error) {
            console.error('Error getting Web analytics:', error);
            res.status(500).json({ message: 'Failed to get Web analytics' });
        }
    }
    static async getUserVoipChartData(req, res) {
        try {
            let principal = req.principal;
            const startDate = req.query.startDate;
            const endDate = req.query.endDate;
            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }
            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;
            const analytics = await AnalyticsService_1.default.getUserVoipChartData(principal.id, end, start);
            console.log("analytics", analytics);
            res.json({
                analytics
            });
        }
        catch (error) {
            console.error('Error getting VoIP analytics:', error);
            res.status(500).json({ message: 'Failed to get VoIP analytics' });
        }
    }
    static async getUserWebChartData(req, res) {
        try {
            let principal = req.principal;
            const startDate = req.query.startDate;
            const endDate = req.query.endDate;
            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }
            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;
            const analytics = await AnalyticsService_1.default.getUserWebChartData(principal.id, end, start);
            res.json({
                analytics
            });
        }
        catch (error) {
            console.error('Error getting Web analytics:', error);
            res.status(500).json({ message: 'Failed to get Web analytics' });
        }
    }
    static async getUserVoipSessions(req, res) {
        try {
            let principal = req.principal;
            const startDate = req.query.startDate;
            const endDate = req.query.endDate;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            console.log("page", page);
            console.log("limit", limit);
            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }
            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;
            const sessions = await AnalyticsService_1.default.getUserVoipSessions(principal.id, end, start, page, limit);
            res.json(sessions);
        }
        catch (error) {
            console.error('Error getting property transcripts:', error);
            res.status(500).json({ message: 'Failed to get property transcripts' });
        }
    }
    static async getUserVoipTranscriptData(req, res) {
        try {
            const sessionId = req.query.id;
            const transcript = await AnalyticsService_1.default.getUserVoipTranscriptData(sessionId);
            res.json(transcript);
        }
        catch (error) {
            console.error('Error getting property transcript:', error);
            res.status(500).json({ message: 'Failed to get property transcript' });
        }
    }
    static async getUserWebTranscripts(req, res) {
        try {
            let principal = req.principal;
            const startDate = req.query.startDate;
            const endDate = req.query.endDate;
            if (!endDate) {
                res.status(400).json({ message: 'endDate is required' });
                return;
            }
            const end = new Date(endDate);
            const start = startDate ? new Date(startDate) : undefined;
            const transcripts = await AnalyticsService_1.default.getUserWebSessions(principal.id, end, start);
            res.json(transcripts);
        }
        catch (error) {
            console.error('Error getting user transcripts:', error);
            res.status(500).json({ message: 'Failed to get user transcripts' });
        }
    }
}
exports.default = AnalyticsController;
