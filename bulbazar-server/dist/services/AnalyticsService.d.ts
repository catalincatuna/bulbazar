import { LiveSessionAnalytics, LiveSessionMainInfo } from "../models/entities/LiveSessionAnalytics";
import { LiveSessionTranscribeMessage } from "../models/entities/LiveSessionTranscribeMessage";
export default class AnalyticsService {
    static getUserVoipAnalytics(userId: string, end: Date, start?: Date): Promise<LiveSessionAnalytics>;
    static getUserVoipChartData(userId: string, end: Date, start?: Date): Promise<any[]>;
    static getUserWebAnalytics(userId: string, end: Date, start?: Date): Promise<LiveSessionAnalytics>;
    static getUserWebChartData(userId: string, end: Date, start?: Date): Promise<any[]>;
    static getUserWebSessions(userId: string, end: Date, start?: Date): Promise<LiveSessionMainInfo[]>;
    static getUserVoipSessions(userId: string, end: Date, start?: Date, page?: number, limit?: number, sortBy?: string): Promise<{
        sessions: LiveSessionMainInfo[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    static getUserVoipTranscriptData(sessionId: string): Promise<LiveSessionTranscribeMessage[]>;
}
