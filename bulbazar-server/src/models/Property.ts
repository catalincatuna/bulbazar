import mongoose, { Document, Schema } from 'mongoose';
import { StoredFile } from './StoredFile';
import { IUser } from './User';
import { PropertyFacilities } from './PropertyFacilities';
import { PropertyRules } from './PropertyRules';
// @ts-expect-error: PropertyProcessedFieldData module may not be generated yet
import type { PropertyProcessedFieldData, PropertyProcessedDataFields } from './PropertyProcessedFieldData';
import { PropertyCustomInstruction } from './PropertyCustomInstruction';
import { UserSubscriptionStatus } from './UserSubscription';
import { LanguageCode } from '@bulbazar/libs';

export interface IProperty extends Document {
    userId: string;
    country: string;
    defaultLanguage: LanguageCode;
    externalPropertyUrl?: string;
    name: string;
    address: string;
    type: 'apartment';
    facilities: PropertyFacilities;
    instructions: PropertyCustomInstruction[];
    rules: PropertyRules;
    thumbnail?: StoredFile;
    description?: string;
    hostPhoneNumber?: string;
    unprocessedDataVersion?: number;
    processedDataVersion?: number;
    processedData?: Record<PropertyProcessedDataFields, PropertyProcessedFieldData>[];
    totalCredits: number;
    currentCycleCredits: number;
    subscriptionStatus?: UserSubscriptionStatus;
    phoneAllocationStatus: 'no_allocation' | 'allocated' | 'waiting_allocation';
    subscriptionStartedAt?: number;
    subscriptionEndedAt?: number;
}

const PropertySchema = new Schema<IProperty>({
    userId: {
        type: String,
        ref: 'User',
        required: true
    },
    country: {
        type: String,
        required: true,
        trim: true,
        default: 'ro',
    },
    defaultLanguage: {
      type: String,
      required: true,
      default: LanguageCode.EN,
    },
    externalPropertyUrl: {
        type: String,
        required: false,
        trim: true,
        lowercase: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['apartment'], // restrict to "apartment"
        required: true,
        trim: true
    },
    thumbnail: {
        type: Object, // you may use a more specific schema if StoredFile is defined as such
        required: false
    },
    facilities: {
        type: Schema.Types.Mixed, // or define a dedicated Schema if needed
        required: true
    },
    rules: {
        type: Schema.Types.Mixed, // or define a dedicated Schema if needed
        required: true
    },
    instructions: {
        type: Schema.Types.Mixed, // or define a dedicated Schema if needed
        required: false
    },
    description: {
        type: String,
        required: false
    },
    phoneAllocationStatus: {
        type: String,
        enum: ['no_allocation', 'allocated', 'waiting_allocation'],
        default: 'no_allocation',
        required: true
    },
    hostPhoneNumber: {
        type: String,
        required: false,
        trim: true
    },
    unprocessedDataVersion: {
        type: Number,
        required: false,
        trim: true
    },
    processedDataVersion: {
        type: Number,
        required: false,
        trim: true
    },
    processedData: {
        type: Schema.Types.Mixed, // or define a dedicated Schema if needed
        required: false
    },
    totalCredits : {
        type: Number,
        required: false
    },
    currentCycleCredits : {
        type: Number,
        required: false
    },
    //  Subscription fields
    subscriptionStatus: {
        type: String,
        enum: Object.values(UserSubscriptionStatus),
        default: undefined,
        required: false
    },
    subscriptionStartedAt: {
        type: Number,
        required: false
    },
    subscriptionEndedAt: {
        type: Number,
        required: false
    }
}, {
    timestamps: true,
    minimize: false, // otherwise empty objects like rules would be not saved at all
});

PropertySchema.index({ userId: 1, createdOn: -1 });

export const Property = mongoose.model<IProperty, mongoose.Model<IProperty>>('Property', PropertySchema);

