import { StoredFile } from "./stored-file";
import {PropertyFacilities} from "@/model/property-facilities.ts";
import {PropertyRules} from "@/model/property-rules.ts";
import {PropertyCustomInstruction} from "@/model/property-custom-instruction.ts";
import {LanguageCode} from "@bulbazar/libs";

/** App-facing state machine */
export enum UserSubscriptionStatus {
    Active = "active",                 // billing ok, full access
    ScheduledCancel = "scheduled_cancel", // cancel_at_period_end=true, still active until currentPeriodEnd
    GracePeriod = "grace_period",      // renewal failed; app grants 30 days access
    Ended = "ended",                   // access revoked & cleaned up
}


export interface Property {
    _id: string;
    userId: string;
    bookingUrl?: string;
    airbnbUrl?: string;
    rules: PropertyRules;
    facilities: PropertyFacilities;
    instructions: PropertyCustomInstruction[];
    name: string;
    defaultLanguage: LanguageCode;
    address: string;
    type: string;
    thumbnail: StoredFile;
    description: string;
    hostPhoneNumber?: string;

    phoneAllocationStatus: 'no_allocation' | 'allocated' | 'waiting_allocation';
    subscriptionStatus?: UserSubscriptionStatus;

    subscriptionStartedAt?: number;
    subscriptionEndedAt?: number;
}
