import mongoose, {Document, Schema} from "mongoose";
import Stripe from "stripe";

/** App-facing state machine */
export enum UserSubscriptionStatus {
    Active = "active",                 // billing ok, full access
    ScheduledCancel = "scheduled_cancel", // cancel_at_period_end=true, still active until currentPeriodEnd
    GracePeriod = "grace_period",      // renewal failed; app grants 30 days access
    Ended = "ended",                   // access revoked & cleaned up
}

/** Stripe’s raw status (optional, for auditing/analytics) */
export enum StripeSubscriptionStatus {
    Trialing = "trialing",
    Active = "active",
    PastDue = "past_due",
    Unpaid = "unpaid",
    Canceled = "canceled",
    Incomplete = "incomplete",
    IncompleteExpired = "incomplete_expired",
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

    // timings (ms since epoch)
    startedAt: number;
    endedAt?: number;
    currentPeriodEnd?: number;
    lastPaymentAt?: number;
    validUntil: number;

    // cancel / grace
    cancelAtPeriodEnd?: boolean;
    graceExpiresAt?: number; // TODO not using. we use validUntil + one month
    nextBillingDate?: number;

    // optional
    paused?: boolean;
    metadata?: Record<string, any>;
}

const UserSubscriptionSchema = new Schema<IUserSubscription>(
    {
        userId: {type: String, required: true, index: true},
        stripeSubscriptionId: {type: String, required: true, unique: true, index: true},
        propertyId: {type: String, required: true, index: true},

        status: {
            type: String,
            enum: Object.values(UserSubscriptionStatus),
            required: true,
            index: true,
        },

        stripeStatus: {
            type: String,
            enum: Object.values(StripeSubscriptionStatus),
            default: undefined,
            index: true,
        },

        type: {
            type: String,
            enum: ["paid", "invitation"],
            default: 'paid',
            required: true,
        },
        billingDetails: {
            type: Schema.Types.Mixed,
            required: false // TODO maybe true
        },

        startedAt: {type: Number, required: true},
        endedAt: {type: Number},
        currentPeriodEnd: {type: Number},
        lastPaymentAt: {type: Number},
        validUntil: {type: Number, required: true},

        cancelAtPeriodEnd: {type: Boolean},
        graceExpiresAt: {type: Number},
        nextBillingDate: {type: Number},

        paused: {type: Boolean},
        metadata: {type: Schema.Types.Mixed},
    },
    {timestamps: true}
);

// Helpful indexes
UserSubscriptionSchema.index({userId: 1, status: 1});
UserSubscriptionSchema.index({userId: 1, propertyId: 1});

export const UserSubscription = mongoose.model<IUserSubscription>(
    "UserSubscription",
    UserSubscriptionSchema,
    "user_subscriptions"
);
