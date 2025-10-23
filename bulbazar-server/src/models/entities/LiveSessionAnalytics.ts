import { LiveSessionTranscribeMessage } from "./LiveSessionTranscribeMessage";

export interface LiveSessionMainInfo  {
    id: string;
    callerPhoneNumber: string;
    startedOn: number;
    duration: number;
    propertyName: string;
}

export interface LiveSessionAnalytics {

    totalCalls: number;
    averageCallDuration: number;
    callsRedirected: number;
    numberOfDifferentCallers: number;
}

export interface AnalyticsSummary {
    averageCallDuration: number;
    callsRedirected: number;
    numberOfDifferentCallers: number;
}

export interface AnalyticsChartData {
    date: string;
    PropertyA: number;
    PropertyB: number;
}

export interface PropertyAnalytics {
    summary: AnalyticsSummary;
    chartData: AnalyticsChartData[];
}