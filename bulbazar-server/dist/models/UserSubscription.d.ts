import mongoose, { Document } from "mongoose";
import Stripe from "stripe";
/** App-facing state machine */
export declare enum UserSubscriptionStatus {
    Active = "active",// billing ok, full access
    ScheduledCancel = "scheduled_cancel",// cancel_at_period_end=true, still active until currentPeriodEnd
    GracePeriod = "grace_period",// renewal failed; app grants 30 days access
    Ended = "ended"
}
/** Stripe’s raw status (optional, for auditing/analytics) */
export declare enum StripeSubscriptionStatus {
    Trialing = "trialing",
    Active = "active",
    PastDue = "past_due",
    Unpaid = "unpaid",
    Canceled = "canceled",
    Incomplete = "incomplete",
    IncompleteExpired = "incomplete_expired"
}
export interface SubscriptionBillingDetails {
    address: Stripe.Address;
    companyName?: string;
    companyTaxId?: string;
}
export interface IUserSubscription extends Document {
    userId: string;
    stripeSubscriptionId: string;
    propertyId: string;
    status: UserSubscriptionStatus;
    stripeStatus?: StripeSubscriptionStatus;
    billingDetails: SubscriptionBillingDetails;
    type: "paid" | "invitation";
    startedAt: number;
    endedAt?: number;
    currentPeriodEnd?: number;
    lastPaymentAt?: number;
    validUntil: number;
    cancelAtPeriodEnd?: boolean;
    graceExpiresAt?: number;
    nextBillingDate?: number;
    paused?: boolean;
    metadata?: Record<string, any>;
}
export declare const UserSubscription: mongoose.Model<IUserSubscription, {}, {}, {}, mongoose.Document<unknown, {}, IUserSubscription, {}, {}> & IUserSubscription & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
