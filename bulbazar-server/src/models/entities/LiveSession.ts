import mongoose, { Document, Schema } from 'mongoose';
import { LiveSessionStatus } from "./LiveSessionStatus";
import { LiveSessionTranscribeMessage } from "./LiveSessionTranscribeMessage";
import { CallPropertyContext } from "../calls/CallPropertyContext";

export interface ILiveSession extends Document {
    propertyId: string;
    propertyContext: CallPropertyContext;
    calledPhoneNumber?: string;
    callerPhoneNumber?: string;
    status: LiveSessionStatus;
    startedOn: number;
    endedOn?: number;
    duration: number;
    credits: number;
    transcription: LiveSessionTranscribeMessage[];
}

// Create a schema for CallPropertyContext
const CallPropertyContextSchema = new Schema<CallPropertyContext>({
    propertyName: { type: String, required: true },
    propertyAddress: { type: String, required: true },
    userInstructions: { type: [String], required: true },
    hostPhoneNumber: { type: String, required: true }
});

const LiveSessionSchema = new Schema<ILiveSession>({
    propertyId: {
        type: String,
        required: true,
        trim: true
    },
    propertyContext: {
        type: CallPropertyContextSchema,
        required: true
    },
    calledPhoneNumber: {
        type: String,
        required: false,
        trim: true
    },
    callerPhoneNumber: {
        type: String,
        required: false,
        trim: true
    },
    status: {
        type: String,
        enum: Object.values(LiveSessionStatus),
        required: true
    },
    startedOn: {
        type: Number,
        required: true
    },
    endedOn: {
        type: Number,
        required: false
    },
    duration: {
        type: Number,
        required: true
    },
    credits: {
        type: Number,
        required: true
    },
    transcription: {
        type: [Object],
        required: true
    }
}, {
    timestamps: true
});

LiveSessionSchema.index({ propertyId: 1 });

export const LiveSession = mongoose.model<ILiveSession>('LiveSession', LiveSessionSchema, 'live_session');
