import {WebrtcSessionStatus} from "@/model/webrtc-session-status.ts";

export interface WebrtcSession {
    _id: string;
    propertyId: string;
    isTrial: boolean;
    status: WebrtcSessionStatus;
    startedOn: number;
    endedOn?: number;
    duration: number;
    openAISecret: string;
    aiModel: string;
    transcribeModel: string;
    // transcription: LiveSessionTranscribeMessage[];
}