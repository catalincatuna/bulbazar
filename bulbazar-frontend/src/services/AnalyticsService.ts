import {axiosInstance} from '@/lib/axios.config.ts';

interface Analytics {
    stats: {
        totalCalls: number;
        totalCallers: number;
    };
}

export class AnalyticsService {

    public static async getStatsAnalytics(startDate?: string, endDate?: string): Promise<any> {
        const params: any = {};
        
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        
        const response = await axiosInstance.get('/analytics/voip/stats', { params });
        console.log("stats response", response.data);
        return response.data;
    }
    
    public static async getChartsAnalytics(startDate?: string, endDate?: string): Promise<any> {
        const params: any = {};
        
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        
        const response = await axiosInstance.get('/analytics/voip/chart', { params });
        console.log("charts response", response.data);
        return response.data.analytics;
    }
    
    public static async getTranscriptsAnalytics(startDate?: string, endDate?: string, page: number = 1, limit: number = 20, sortBy?: string): Promise<any> {
        const params: any = {};
        
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        params.page = page;
        params.limit = limit;
        if (sortBy) params.sortBy = sortBy;
        
        const response = await axiosInstance.get('/analytics/voip/transcripts', { params });
        console.log(response.data);
        return response.data;
    }
    
    public static async getTranscriptAnalytics(sessionId: string): Promise<any> {
        const response = await axiosInstance.get(`/analytics/voip/transcript/id`, {params: {id: sessionId}} );
        console.log("transcript response", response.data);
        return response.data;
    }
}