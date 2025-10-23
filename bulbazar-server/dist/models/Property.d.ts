import mongoose, { Document } from 'mongoose';
import { StoredFile } from './StoredFile';
import { PropertyFacilities } from './PropertyFacilities';
import { PropertyRules } from './PropertyRules';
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
export declare const Property: mongoose.Model<IProperty, {}, {}, {}, mongoose.Document<unknown, {}, IProperty, {}, {}> & IProperty & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
