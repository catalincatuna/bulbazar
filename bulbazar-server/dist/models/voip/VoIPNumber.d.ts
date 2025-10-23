import mongoose, { Document } from 'mongoose';
export type VoIPNumberStatus = 'free' | 'allocated';
export interface VoIPNumberEvent {
    type: 'allocated' | 'deallocated' | 'created';
    timestamp: number;
    data?: Record<string, any>;
}
export interface IVoIPNumber extends Document {
    phone: string;
    country: string;
    provider: string;
    status: VoIPNumberStatus;
    allocatedToPropertyId?: string;
    lastInteractionTimestamp?: number;
    eventLog: VoIPNumberEvent[];
}
export declare const VoIPNumber: mongoose.Model<IVoIPNumber, {}, {}, {}, mongoose.Document<unknown, {}, IVoIPNumber, {}, {}> & IVoIPNumber & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
