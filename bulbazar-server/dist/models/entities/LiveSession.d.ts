import mongoose, { Document } from 'mongoose';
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
export declare const LiveSession: mongoose.Model<ILiveSession, {}, {}, {}, mongoose.Document<unknown, {}, ILiveSession, {}, {}> & ILiveSession & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
