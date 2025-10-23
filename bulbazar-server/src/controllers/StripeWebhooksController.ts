import {Request, Response} from "express";
import Stripe from "stripe";
import {StripeService} from "../services/StripeService";
import {PaymentService} from "../services/PaymentService";

export class StripeWebhooksController {

    public static async handleWebhook(req: Request, res: Response): Promise<void> {
        const sig = req.headers['stripe-signature'] as string;

        let event: Stripe.Event;

        try {
            event = StripeService.constructEvent(req.body, sig);
        } catch (err: any) {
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
                    const invoice = event.data.object as Stripe.Invoice;
                    await PaymentService.handlePaymentSucceeded(invoice);
                    break;
                }

                case 'invoice.payment_failed': {
                    console.log('invoice.payment_failed received');
                    const invoice = event.data.object as Stripe.Invoice;
                    await PaymentService.handlePaymentFailed(invoice);
                    break;
                }

                case 'customer.subscription.updated': {
                    break;
                }

                case 'customer.subscription.deleted': {
                    // emmited on direct stop from console, or after period end for stopped subscriptions
                    const subscription = event.data.object as Stripe.Subscription;

                    // TODO: Mark subscription as canceled in your DB
                    console.log(`🚫 Subscription ${subscription.id} canceled`);
                    await PaymentService.handleDeletedSubscription(subscription);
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