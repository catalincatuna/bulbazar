import { axiosInstance } from "@/lib/axios.config";
import {WebrtcSession} from "@/model/webrtc-session.ts";
import { AssistantMessage, UserMessage } from "@bulbazar/libs";

export class WebRTCSessionsService {
    public static async createSession(propertyId: string): Promise<WebrtcSession> {
        try {
            const response = await axiosInstance.post<WebrtcSession>('/webrtc-sessions', { propertyId });
            return response.data;
        } catch (err: any) {
            throw err; 
        }
    }

    public static async setSessionAsStarted(id: string): Promise<void> {
        const response = await axiosInstance.put<void>(`/webrtc-sessions/${id}/started`);
        return response.data;
    }


    public static async setSessionAsClosed(id: string, userEmail: string, trialSecondsLeft: number): Promise<void> {
        const response = await axiosInstance.put<void>(`/webrtc-sessions/${id}/closed`, {userEmail, trialSecondsLeft});
        return response.data;
    }

    public static async updateSessionProgress(id: string, progress: number): Promise<void> {
        const response = await axiosInstance.put<void>(`/webrtc-sessions/${id}/progress`, {progress});
        return response.data;
    }

    public static async updateSessionMessages(id: string, messages: (AssistantMessage | UserMessage)[]): Promise<void> {
        const response = await axiosInstance.put<void>(`/webrtc-sessions/${id}/messages`, {messages});
        return response.data;
    }
}
