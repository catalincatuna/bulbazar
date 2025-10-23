import mongoose, { Document } from 'mongoose';
import { LiveSessionTranscribeMessage } from "./entities/LiveSessionTranscribeMessage";
import { WebRTCSessionStatus } from "./WebRTCSessionStatus";
export interface IWebRTCSession extends Document {
    propertyId: string;
    aiModel: string;
    transcribeModel: string;
    isTrial: boolean;
    status: WebRTCSessionStatus;
    startedOn: number;
    endedOn?: number;
    duration: number;
    transcription: LiveSessionTranscribeMessage[];
    openAISecret: string;
}
export declare const WebRTCSession: mongoose.Model<IWebRTCSession, {}, {}, {}, mongoose.Document<unknown, {}, IWebRTCSession, {}, {}> & IWebRTCSession & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
