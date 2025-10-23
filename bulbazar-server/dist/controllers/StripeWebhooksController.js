"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeWebhooksController = void 0;
const StripeService_1 = require("../services/StripeService");
const PaymentService_1 = require("../services/PaymentService");
class StripeWebhooksController {
    static async handleWebhook(req, res) {
        const sig = req.headers['stripe-signature'];
        let event;
        try {
            event = StripeService_1.StripeService.constructEvent(req.body, sig);
        }
        catch (err) {
            res.status(400).send(`Webhook Error: ${err.message}`);
            return;
        }
        switch (event.type) {
            // case 'checkout.session.completed': {
            //     const session = event.data.object as Stripe.Checkout.Session;
            //     const stripeSubId = session.subscription as string;
            //     const propertyId = session.metadata?.propertyId;
            //     if (!propertyId) {
            //         throw new CriticalError("PropertyId not present on metadata");
            //     }
            //     await PaymentService.createSubscription(propertyId, stripeSubId);
            //     break;
            // }
            case 'invoice.payment_succeeded': {
                console.log('invoice.payment_succeeded received');
                const invoice = event.data.object;
                await PaymentService_1.PaymentService.handlePaymentSucceeded(invoice);
                break;
            }
            case 'invoice.payment_failed': {
                console.log('invoice.payment_failed received');
                const invoice = event.data.object;
                await PaymentService_1.PaymentService.handlePaymentFailed(invoice);
                break;
            }
            case 'customer.subscription.updated': {
                break;
            }
            case 'customer.subscription.deleted': {
                // emmited on direct stop from console, or after period end for stopped subscriptions
                const subscription = event.data.object;
                // TODO: Mark subscription as canceled in your DB
                console.log(`🚫 Subscription ${subscription.id} canceled`);
                await PaymentService_1.PaymentService.handleDeletedSubscription(subscription);
                break;
            }
            case 'charge.refunded': {
                break;
            }
            default:
                break;
        }
        res.status(200).send('Webhook received');
    }
}
exports.StripeWebhooksController = StripeWebhooksController;
