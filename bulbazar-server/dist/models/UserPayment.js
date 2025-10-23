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
exports.UserPayment = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const UserPaymentSchema = new mongoose_1.Schema({
    userId: { type: String, required: true, index: true },
    propertyId: { type: String, required: true, index: true },
    propertyName: { type: String, required: true, index: true },
    subscriptionId: { type: String, required: false, index: true },
    stripeCustomerId: { type: String, required: true },
    stripeSubscriptionId: { type: String, required: true },
    stripeInvoiceId: { type: String, required: true, unique: true },
    stripeInvoiceNumber: { type: String, required: true, unique: true },
    internalInvoiceId: { type: String, required: true, unique: true },
    invoiceUrl: { type: String, required: false, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    status: { type: String, enum: ['paid', 'refunded'], required: true },
    billingReason: { type: String, required: true },
    paidAt: { type: Number, required: true },
}, {
    timestamps: true
});
UserPaymentSchema.index({ paidAt: -1 });
exports.UserPayment = mongoose_1.default.model('UserPayment', UserPaymentSchema, 'user_payments');
