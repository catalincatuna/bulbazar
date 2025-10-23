import mongoose, { Document, Schema } from 'mongoose';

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

const VoIPNumberSchema = new Schema<IVoIPNumber>({
    phone: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        index: true,
    },
    country: {
        type: String,
        required: true,
        trim: true
    },
    provider: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['free', 'allocated'],
        required: true,
    },
    allocatedToPropertyId: {
        type: String,
        ref: 'Property',
        required: false,
    },
    lastInteractionTimestamp: {
        type: Number,
        required: false
    },
    eventLog: {
        type: [Object],
        required: true,
    }
}, {
    timestamps: true
});

VoIPNumberSchema.index({ lastInteractionTimestamp: 1 });
VoIPNumberSchema.index(
    { allocatedToPropertyId: 1 },
    {
        unique: true,
        partialFilterExpression: { allocatedToPropertyId: { $exists: true, $ne: null } },
    }
);

export const VoIPNumber = mongoose.model<IVoIPNumber, mongoose.Model<IVoIPNumber>>('VoIPNumber', VoIPNumberSchema);
