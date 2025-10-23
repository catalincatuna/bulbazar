import {SubscriptionStatus} from "@/model/subscription-status.ts";
import {SubscriptionType} from "@/model/subscription-type.ts";

export interface UserSubscription {
    _id: string;
    userId: string;
    stripeSubscriptionId: string;
    propertyId: string;
    propertyName: string; // foreign
    status: SubscriptionStatus;
    type: SubscriptionType;
    startedAt: number;
    endedAt?: number;
    cancelAtPeriodEnd?: boolean;
    nextBillingDate?: number;
    lastPaymentAt?: number;
    validUntil: number;
    metadata?: Record<string, any>;
}