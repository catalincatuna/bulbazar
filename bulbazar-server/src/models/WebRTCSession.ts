import mongoose, { Document, Schema } from 'mongoose';
import { LiveSessionStatus } from "./entities/LiveSessionStatus";
import { LiveSessionTranscribeMessage } from "./entities/LiveSessionTranscribeMessage";
import {WebRTCSessionStatus} from "./WebRTCSessionStatus";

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

const WebRTCSessionSchema = new Schema<IWebRTCSession>({
    propertyId: {
        type: String,
        required: true,
    },
    aiModel: {
        type: String,
        required: true,
    },
    transcribeModel: {
        type: String,
        required: true,
    },
    isTrial: {
        type: Boolean,
        required: true,
    },
    status: {
        type: String,
        enum: Object.values(WebRTCSessionStatus),
        required: true,
    },
    startedOn: {
        type: Number,
        required: true,
    },
    endedOn: {
        type: Number,
    },
    duration: {
        type: Number,
        required: true,
    },
    transcription: {
        type: [Object],
        required: true,
    },
    openAISecret: {
        type: String,
        required: true,
    },
});

export const WebRTCSession = mongoose.model<IWebRTCSession>('WebRTCSession', WebRTCSessionSchema);  
