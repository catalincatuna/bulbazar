"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeService = exports.stripeInstance = void 0;
const stripe_1 = __importDefault(require("stripe"));
const env_1 = require("../config/env");
const StripeError_1 = require("../errors/StripeError");
const CriticalError_1 = require("../errors/CriticalError");
// import {Translate} from "../../i18n";
exports.stripeInstance = new stripe_1.default(env_1.env.STRIPE_SECRET_KEY, {});
class StripeService {
    static constructEvent(body, signatureHeader) {
        try {
            return exports.stripeInstance.webhooks.constructEvent(body, signatureHeader, env_1.env.STRIPE_WEBHOOK_SECRET);
        }
        catch (err) {
            console.error('Webhook signature verification failed:', err.message);
            throw new StripeError_1.StripeError(err);
        }
    }
    static getSubscription(id) {
        return exports.stripeInstance.subscriptions.retrieve(id);
    }
    static async getCheckoutSession(subscriptionId) {
        const sessionsList = await exports.stripeInstance.checkout.sessions.list({ subscription: subscriptionId });
        return sessionsList.data[0];
    }
    static async createSubscriptionCheckoutSession(options) {
        if (!options.email && !options.customerId) {
            throw new CriticalError_1.CriticalError('Email or customer id are mandatory');
        }
        let params = {
            mode: 'subscription',
            // locale: options.locale as ('ro' | 'en'),
            locale: 'en',
            payment_method_types: ['card'],
            tax_id_collection: { enabled: true },
            automatic_tax: { enabled: true },
            custom_text: {},
            line_items: [
                {
                    price: env_1.env.STRIPE_PRICE_ID,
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
            subscription_data: {
                metadata: {
                    propertyId: options.propertyId,
                },
            }
        };
        if (options.customerId) {
            params.customer = options.customerId;
            params.customer_update = { address: 'auto', name: 'auto' }; // update the customer billing address from the checkout session. this will allow us to receive the billing info in the invoice paid event.
        }
        else {
            params.customer_email = options.email;
        }
        const session = await exports.stripeInstance.checkout.sessions.create(params);
        return session;
    }
}
exports.StripeService = StripeService;
