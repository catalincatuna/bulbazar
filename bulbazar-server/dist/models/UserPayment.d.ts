import mongoose, { Document } from 'mongoose';
export interface IUserPayment extends Document {
    userId: string;
    propertyId: string;
    propertyName: string;
    subscriptionId?: string;
    stripeCustomerId: string;
    stripeSubscriptionId: string;
    stripeInvoiceId: string;
    stripeInvoiceNumber: string;
    internalInvoiceId: string;
    invoiceUrl?: string;
    amount: number;
    currency: string;
    status: 'paid' | 'refunded' | 'failed';
    billingReason: string;
    paidAt: number;
}
export declare const UserPayment: mongoose.Model<IUserPayment, {}, {}, {}, mongoose.Document<unknown, {}, IUserPayment, {}, {}> & IUserPayment & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
