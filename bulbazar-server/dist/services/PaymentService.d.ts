import { IProperty } from '../models/Property';
import { IUserSubscription, SubscriptionBillingDetails } from "../models/UserSubscription";
import Stripe from "stripe";
export declare class PaymentService {
    static createPaymentSession(propertyId: string): Promise<any>;
    static createAppSubscription(property: IProperty, stripeSubscriptionId: string, validUntil: number, billingDetails: SubscriptionBillingDetails): Promise<IUserSubscription>;
    static handlePaymentSucceeded(invoice: Stripe.Invoice): Promise<void>;
    static restoreSubscription(subscriptionId: string): Promise<IUserSubscription | null>;
    static cancelSubscription(subscriptionId: string): Promise<IUserSubscription | null>;
    private static extractCompanyData;
    static handlePaymentFailed(invoice: Stripe.Invoice): Promise<void>;
    static handleDeletedSubscription(stripeSub: Stripe.Subscription): Promise<void>;
    static getPastDuePaymentUrl(appSubscriptionId: string): Promise<string>;
}
