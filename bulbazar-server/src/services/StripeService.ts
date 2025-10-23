import Stripe from 'stripe';
import {env} from '../config/env';
import {StripeError} from "../errors/StripeError";
import {ValidationError} from "../core/validator/GenericValidator";
import {CriticalError} from "../errors/CriticalError";
// import {Translate} from "../../i18n";

export const stripeInstance = new Stripe(env.STRIPE_SECRET_KEY, {
});

export class StripeService {

    static constructEvent(body: any, signatureHeader: string) {
        try {
            return stripeInstance.webhooks.constructEvent(body, signatureHeader, env.STRIPE_WEBHOOK_SECRET);
        } catch (err: any) {
            console.error('Webhook signature verification failed:', err.message);
            throw new StripeError(err);
        }
    }

    static getSubscription(id: string): Promise<Stripe.Subscription> {
        return stripeInstance.subscriptions.retrieve(id);
    }

    static async getCheckoutSession(subscriptionId: string): Promise<Stripe.Checkout.Session> {
        const sessionsList = await stripeInstance.checkout.sessions.list({subscription: subscriptionId});
        return sessionsList.data[0]!;
    }

    static async createSubscriptionCheckoutSession(options: {
        email?: string;
        customerId?: string;
        propertyId: string;
        successUrl: string;
        cancelUrl: string;
        locale: string;
    }) {
        if (!options.email && !options.customerId) {
            throw new CriticalError('Email or customer id are mandatory');
        }
        let params: Stripe.Checkout.SessionCreateParams = {
            mode: 'subscription',
            // locale: options.locale as ('ro' | 'en'),
            locale: 'en',
            payment_method_types: ['card'],
            tax_id_collection: {enabled: true},
            automatic_tax: {enabled: true},
            custom_text: {

            },
            line_items: [
                {
                    price: env.STRIPE_PRICE_ID,
                    quantity: 1,
                    // tax_rates: [env.STRIPE_RO_TAX_RATE],
                },
            ],
            billing_address_collection: 'required',
            success_url: `${options.successUrl}?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: options.cancelUrl,
            // custom_fields: [
            //     {
            //         key: 'company_name',
            //         label: { type: 'custom', custom: Translate('checkout.companyName', options.locale) },
            //         type: 'text',
            //         optional: true
            //     },
            //     {
            //         key: 'cui',
            //         label: { type: 'custom', custom: Translate('checkout.companyId', options.locale) },
            //         type: 'text',
            //         optional: true
            //     }],
            subscription_data: { // we put the propertyId on the subscription entity
                metadata: {
                    propertyId: options.propertyId,
                },
            }
        };
        if (options.customerId) {
            params.customer = options.customerId;
            params.customer_update = {address: 'auto', name: 'auto'} // update the customer billing address from the checkout session. this will allow us to receive the billing info in the invoice paid event.
        } else {
            params.customer_email = options.email;
        }
        const session = await stripeInstance.checkout.sessions.create(params);

        return session;
    }
}
