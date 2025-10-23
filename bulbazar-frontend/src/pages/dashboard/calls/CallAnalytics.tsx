export interface LiveSessionAnalytics {
    totalSessions: number;
    totalDuration: number;
    totalCredits: number;
    callsRedirected: number;
    dailyCalls: number[];
    dailyMinutes: number[];
}

export enum AnalyticsService {
    web = "web",
    voip = "voip"
}
