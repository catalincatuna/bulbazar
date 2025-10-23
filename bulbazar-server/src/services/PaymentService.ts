import {IProperty, Property} from '../models/Property';
import {IUser, User} from '../models/User';
import {stripeInstance, StripeService} from './StripeService';
import {env} from '../config/env';
import {IUserSubscription, StripeSubscriptionStatus, SubscriptionBillingDetails, UserSubscription, UserSubscriptionStatus} from "../models/UserSubscription";
import {CriticalError} from "../errors/CriticalError";
import Stripe from "stripe";
import {UserPayment} from "../models/UserPayment";
import {PropertyService} from "./PropertyService";
import {InvoiceService} from "./invoice/InvoiceService";
import {BusinessError} from "../errors/BusinessError";
import {Utils} from "../core/Utils";
import {VoIPNumberAllocationService} from "./VoIPNumberAllocationService";

type CardSummary = {
    label: string | null;
    brand?: string;
    last4?: string;
    exp_month?: number;
    exp_year?: number;
    type?: string; // e.g. 'card', 'sepa_debit', etc.
};

export class PaymentService {

    static async createPaymentSession(propertyId: string): Promise<any> {
        const property: IProperty | null = await Property.findById(propertyId);
        if (!property) {
            throw new CriticalError(`Property not found ${propertyId}`);
        }
        const user: IUser = (await User.findById(property.userId))!;
        Utils.throwCriticalIfNull(user, property.userId);

        if (property.subscriptionStatus === 'active') {
            // throw new BusinessError(ErrorCodes.SUBSCRIPTION_EXISTS);
        }

        return await StripeService.createSubscriptionCheckoutSession({
            propertyId: propertyId,
            email: user.email,
            customerId: user.stripeCustomerId,
            successUrl: `${env.APP_BASE_DOMAIN}/properties/${propertyId}/details`, // TODO add a param to show a notification in FE
            cancelUrl: `${env.APP_BASE_DOMAIN}/properties/${propertyId}/details`,
            locale: 'ro'
        })
    }

    static async createAppSubscription(property: IProperty, stripeSubscriptionId: string, validUntil: number, billingDetails: SubscriptionBillingDetails): Promise<IUserSubscription> {
        const sub = await UserSubscription.create({
            userId: property.userId,
            propertyId: property.id, // or property._id?.toString()
            stripeSubscriptionId,
            status: UserSubscriptionStatus.Active, // app-side status
            stripeStatus: StripeSubscriptionStatus.Active, // Stripe status snapshot
            billingDetails,
            type: 'paid',
            startedAt: Date.now(),
            validUntil, // your access-until timestamp (ms)
        });
        return sub;
    }

    public static async handlePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
        if (invoice.status !== 'paid') {
            throw new CriticalError("Invoice payment is not PAID");
        }
        const customerId = invoice.customer as string;

        const stripeSubscriptionId = invoice.parent?.subscription_details?.subscription as string;
        if (!stripeSubscriptionId) {
            throw new CriticalError("Subscription id not found on event");
        }
        const stripeSubscription = await StripeService.getSubscription(stripeSubscriptionId);
        const propertyId = stripeSubscription.metadata.propertyId;
        if (!propertyId) {
            throw new CriticalError('PropertyId not found on the subscription');
        }

        const property: IProperty | null = await Property.findById(propertyId);
        if (!property) {
            throw new CriticalError(`Property not found ${propertyId}`);
        }
        const user: IUser | null = await User.findById(property.userId);
        if (!user) {
            throw new CriticalError(`User not found ${property.userId}`);
        }
        if (!user.stripeCustomerId) {
            user.stripeCustomerId = customerId;
            await user.save();
        }

        let currentPeriodEnd = stripeSubscription.items.data[0].current_period_end;

        const checkoutSession = await StripeService.getCheckoutSession(stripeSubscriptionId);

        const addressObject: Stripe.Address | null = invoice.customer_address;
        if (!addressObject) {
            throw new CriticalError('Customer address not received on payment');
        }

        let subscription: IUserSubscription | null = await UserSubscription.findOne({stripeSubscriptionId});
        const companyData = PaymentService.extractCompanyData(checkoutSession);

        let sessionBillingDetails: SubscriptionBillingDetails = {
            address: addressObject,
            companyName: companyData.companyName,
            companyTaxId: companyData.companyId
        }

        if (!subscription) {
            // it is the first payment
            subscription = await this.createAppSubscription(property, stripeSubscriptionId, currentPeriodEnd * 1000, sessionBillingDetails);
        } else {
            // it is a recurrent payment
            // TODO reset testing credits
            subscription.validUntil = currentPeriodEnd * 1000;
            subscription.status = UserSubscriptionStatus.Active;
            subscription.graceExpiresAt = undefined;
            if (!subscription.billingDetails) {
                subscription.billingDetails = sessionBillingDetails;
            } // otherwise keep the same billing throughout cycles
            subscription = await subscription.save();
        }

        const invoiceBilling = subscription.billingDetails;
        console.log('INVOICE BILLING', invoiceBilling, sessionBillingDetails);

        const internalInvoice = await InvoiceService.createInvoice({
            companyId: invoiceBilling.companyTaxId,
            companyName: invoiceBilling.companyName,
            fullName: invoice.customer_name!,
            address: [invoiceBilling.address.line1, addressObject?.line2].filter(x => !!x).join(', '),
            country: invoiceBilling.address.country || 'RO',
            city: invoiceBilling.address.city || '',
            state: invoiceBilling.address.state || '',
            postalCode: invoiceBilling.address.postal_code || '',
            internalNote: 'Stripe invoice id: ' + invoice.id,
            productPrice: invoice.amount_paid / 100,
            productName: 'AI Property Agent',
            mentions: '',
            productDescription: '',
        });

        await UserPayment.create({
            userId: subscription.userId,
            propertyId: propertyId,
            propertyName: property.name,
            stripeCustomerId: customerId,
            stripeInvoiceId: invoice.id,
            stripeInvoiceNumber: invoice.number,
            subscriptionId: subscription.id,
            stripeSubscriptionId: stripeSubscriptionId,
            amount: invoice.amount_paid,
            currency: invoice.currency,
            status: 'paid',
            invoiceUrl: internalInvoice.downloadUrl,
            internalInvoiceId: `${internalInvoice.series}-${internalInvoice.number}`,
            billingReason: invoice.billing_reason,
            paidAt: invoice.status_transitions.paid_at! * 1000,
        });

        await PropertyService.activatePropertySubscription(propertyId);
    }

    static async restoreSubscription(subscriptionId: string): Promise<IUserSubscription | null> {
        // 1) Find our subscription
        const sub: IUserSubscription | null = await UserSubscription.findById(subscriptionId);
        if (!sub) {
            throw new Error(`Subscription ${subscriptionId} not found`);
        }

        // If it's already active and not scheduled to cancel, nothing to do
        if (sub.status === UserSubscriptionStatus.Active && !sub.cancelAtPeriodEnd) {
            return sub;
        }
        if (sub.status !== UserSubscriptionStatus.ScheduledCancel) {
            throw new BusinessError('INVALID_SUBSCRIPTION_STATUS');
        }

        // 2) Invitation subscriptions are app-side only — just flip flags back
        if (sub.type === 'invitation') {
            sub.status = UserSubscriptionStatus.Active;
            sub.cancelAtPeriodEnd = false;
            await sub.save();
            return sub;
        }

        // 3) Paid subscriptions — tell Stripe to stop canceling at period end
        try {
            const stripeSub = await stripeInstance.subscriptions.update(sub.stripeSubscriptionId, {
                cancel_at_period_end: false,
            });

            if (stripeSub.status === 'canceled') {
                // Can't restore if Stripe already fully canceled it
                throw new Error('Stripe subscription is already canceled and cannot be restored');
            }

            // 4) Sync our app-side fields
            sub.status = UserSubscriptionStatus.Active;
            sub.cancelAtPeriodEnd = false;
            sub.stripeStatus = stripeSub.status as StripeSubscriptionStatus;

            // Keep current period end in sync (ms)
            const periodEnd =
                stripeSub.items?.data?.[0]?.current_period_end
                    ? stripeSub.items.data[0].current_period_end * 1000
                    : sub.currentPeriodEnd; // fallback if Stripe doesn’t return it for some reason
            sub.currentPeriodEnd = periodEnd;

            await sub.save();
            return sub;
        } catch (err: any) {
            // Bubble up a clear error
            throw new Error(`Failed to restore subscription ${subscriptionId}: ${err?.message || err}`);
        }
    }

    static async cancelSubscription(subscriptionId: string): Promise<IUserSubscription | null> {
        // 1. Get subscription from our DB
        const sub: IUserSubscription | null = await UserSubscription.findById(subscriptionId);
        if (!sub) {
            throw new Error(`Subscription ${subscriptionId} not found`);
        }
        if (sub.type === 'invitation') {
            // stop it in 48 hrs
            sub.status = UserSubscriptionStatus.ScheduledCancel;
            sub.currentPeriodEnd = new Date().getTime() + (1000 * 60 * 60 * 48); // 48 hrs
        } else {
            // real paid subscription
            let stripeSub;
            let stripeSubscription = await stripeInstance.subscriptions.retrieve(sub.stripeSubscriptionId);
            if (stripeSubscription.status === 'active') {
                stripeSubscription = await stripeInstance.subscriptions.update(sub.stripeSubscriptionId, {
                    cancel_at_period_end: true,
                });
            }
            sub.status = UserSubscriptionStatus.ScheduledCancel;
            sub.cancelAtPeriodEnd = true;
            sub.currentPeriodEnd = stripeSubscription.items.data[0].current_period_end * 1000;
            sub.stripeStatus = stripeSubscription.status as StripeSubscriptionStatus;
        }
        await sub.save();
        return sub;

    }

    private static extractCompanyData(session: Stripe.Checkout.Session): { companyName?: string; companyId?: string } {
        const customFields = session.custom_fields || [];

        const companyName = customFields.find(
            (field: any) => field.key === 'company_name'
        )?.text?.value;

        const companyId = customFields.find(
            (field: any) => field.key === 'cui'
        )?.text?.value;

        return {
            companyName: companyName || undefined,
            companyId: companyId || undefined,
        };
    }

    public static async handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
        const stripeSubscriptionId = invoice.parent?.subscription_details?.subscription as string;
        const subscription: IUserSubscription | null = await UserSubscription.findOne({stripeSubscriptionId});
        const stripeSubscription = await stripeInstance.subscriptions.retrieve(stripeSubscriptionId);
        const propertyId: string = stripeSubscription.metadata['propertyId'];

        if (!propertyId) {
            throw new CriticalError('The subscription does not have a propertyId metadata');
        }

        if (subscription) {
            // TODO notify the user
            subscription.status = UserSubscriptionStatus.GracePeriod;
            await subscription.save();
            const property: IProperty = (await Property.findById(propertyId))!;
            property.subscriptionStatus = subscription.status;
            return;
        } else {
            // it is a first payment. This shouldn't really happen, because all the bad cards are rejecting the payment directly in FE
            return;
        }
    }

    public static async handleDeletedSubscription(stripeSub: Stripe.Subscription): Promise<void> {
        // Find our app-side subscription by Stripe ID
        const sub: IUserSubscription | null = await UserSubscription.findOne({
            stripeSubscriptionId: stripeSub.id,
        });

        // If we don't know this subscription, nothing to update
        if (!sub) return;

        // Mark as ended and clear any grace/cancel flags
        sub.status = UserSubscriptionStatus.Ended;
        sub.cancelAtPeriodEnd = false;
        sub.graceExpiresAt = undefined;

        // Keep Stripe snapshot/status in sync
        sub.stripeStatus = stripeSub.status as StripeSubscriptionStatus;

        const property: IProperty | null = await Property.findById(sub.propertyId);
        if (property) {
            property.subscriptionStatus = undefined;
            await property.save();
        }
        await VoIPNumberAllocationService.deallocateNumberForProperty(property?.id);


        await sub.save();
    }

    static async getPastDuePaymentUrl(appSubscriptionId: string): Promise<string> {
        const sub: IUserSubscription | null = await UserSubscription.findById(appSubscriptionId);
        if (!sub) throw new Error(`Subscription ${appSubscriptionId} not found`);
        if (sub.type === 'paid') {
            // stripe subscription

            // 1) Find latest open (or overdue) invoice for this subscription
            const list = await stripeInstance.invoices.list({
                subscription: sub.stripeSubscriptionId,
                status: 'open',          // open = not paid; includes past_due
                limit: 1,
            });

            let invoice = list.data[0];

            // If no open invoice yet (maybe still draft), try to grab the latest and finalize it
            if (!invoice) {
                const anyList = await stripeInstance.invoices.list({
                    subscription: sub.stripeSubscriptionId,
                    limit: 1,
                });
                invoice = anyList.data[0];
                if (!invoice) {
                    // Fallback to billing portal so the user can update PMs and trigger a retry
                    const cust = (await User.findById(sub.userId))!;
                    const portal = await stripeInstance.billingPortal.sessions.create({
                        customer: cust.stripeCustomerId!,
                        return_url: `${env.APP_BASE_DOMAIN}/subscriptions`,
                    });
                    return portal.url;
                }
                if (invoice.status === 'draft') {
                    invoice = await stripeInstance.invoices.finalizeInvoice(invoice.id!);
                }
            }

            // 2) Ensure we have a payable hosted invoice page
            if (!invoice.hosted_invoice_url) {
                // If somehow missing, create a hosted link by finalizing or falling back
                if (invoice.status === 'draft') {
                    const finalized = await stripeInstance.invoices.finalizeInvoice(invoice.id!);
                    if (finalized.hosted_invoice_url) return finalized.hosted_invoice_url;
                }
                // As a last resort, send them to the billing portal
                const cust = await User.findById(sub.userId);
                const portal = await stripeInstance.billingPortal.sessions.create({
                    customer: cust?.stripeCustomerId!,
                    return_url: `${env.APP_BASE_DOMAIN}/subscriptions`,
                });
                return portal.url;
            }

            return invoice.hosted_invoice_url!;
        } else {
            // invitations
            const session = await this.createPaymentSession(sub.propertyId);
            return session.url;
        }
    }

}
