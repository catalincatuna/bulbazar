"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserSubscription = exports.StripeSubscriptionStatus = exports.UserSubscriptionStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
/** App-facing state machine */
var UserSubscriptionStatus;
(function (UserSubscriptionStatus) {
    UserSubscriptionStatus["Active"] = "active";
    UserSubscriptionStatus["ScheduledCancel"] = "scheduled_cancel";
    UserSubscriptionStatus["GracePeriod"] = "grace_period";
    UserSubscriptionStatus["Ended"] = "ended";
})(UserSubscriptionStatus || (exports.UserSubscriptionStatus = UserSubscriptionStatus = {}));
/** Stripe’s raw status (optional, for auditing/analytics) */
var StripeSubscriptionStatus;
(function (StripeSubscriptionStatus) {
    StripeSubscriptionStatus["Trialing"] = "trialing";
    StripeSubscriptionStatus["Active"] = "active";
    StripeSubscriptionStatus["PastDue"] = "past_due";
    StripeSubscriptionStatus["Unpaid"] = "unpaid";
    StripeSubscriptionStatus["Canceled"] = "canceled";
    StripeSubscriptionStatus["Incomplete"] = "incomplete";
    StripeSubscriptionStatus["IncompleteExpired"] = "incomplete_expired";
})(StripeSubscriptionStatus || (exports.StripeSubscriptionStatus = StripeSubscriptionStatus = {}));
const UserSubscriptionSchema = new mongoose_1.Schema({
    userId: { type: String, required: true, index: true },
    stripeSubscriptionId: { type: String, required: true, unique: true, index: true },
    propertyId: { type: String, required: true, index: true },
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
        type: mongoose_1.Schema.Types.Mixed,
        required: false // TODO maybe true
    },
    startedAt: { type: Number, required: true },
    endedAt: { type: Number },
    currentPeriodEnd: { type: Number },
    lastPaymentAt: { type: Number },
    validUntil: { type: Number, required: true },
    cancelAtPeriodEnd: { type: Boolean },
    graceExpiresAt: { type: Number },
    nextBillingDate: { type: Number },
    paused: { type: Boolean },
    metadata: { type: mongoose_1.Schema.Types.Mixed },
}, { timestamps: true });
// Helpful indexes
UserSubscriptionSchema.index({ userId: 1, status: 1 });
UserSubscriptionSchema.index({ userId: 1, propertyId: 1 });
exports.UserSubscription = mongoose_1.default.model("UserSubscription", UserSubscriptionSchema, "user_subscriptions");
