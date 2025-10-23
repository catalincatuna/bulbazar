import Stripe from 'stripe';
export declare const stripeInstance: Stripe;
export declare class StripeService {
    static constructEvent(body: any, signatureHeader: string): Stripe.Event;
    static getSubscription(id: string): Promise<Stripe.Subscription>;
    static getCheckoutSession(subscriptionId: string): Promise<Stripe.Checkout.Session>;
    static createSubscriptionCheckoutSession(options: {
        email?: string;
        customerId?: string;
        propertyId: string;
        successUrl: string;
        cancelUrl: string;
        locale: string;
    }): Promise<Stripe.Response<Stripe.Checkout.Session>>;
}
