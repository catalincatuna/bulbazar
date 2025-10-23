import { IUser } from "../models/User";
import { IWebRTCSession } from "../models/WebRTCSession";
import { LiveSessionTranscribeMessage } from "../models/entities/LiveSessionTranscribeMessage";
export declare class WebRTCSessionService {
    private static OPENAI_API_URL;
    private static fixGrammar;
    static createSession(propertyId: string, user: IUser): Promise<IWebRTCSession>;
    static handleSessionStarted(sessionId: string): Promise<void>;
    static handleSessionClosed(sessionId: string, userEmail: string, trialSecondsLeft: number): Promise<void>;
    static handleSessionProgress(sessionId: string, elapsedTime: number): Promise<void>;
    static handleSessionMessages(sessionId: string, messages: LiveSessionTranscribeMessage[]): Promise<void>;
    private static createOpenAISettingsFromProperty;
}
