"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const Property_1 = require("../models/Property");
const User_1 = require("../models/User");
const StripeService_1 = require("./StripeService");
const env_1 = require("../config/env");
const UserSubscription_1 = require("../models/UserSubscription");
const CriticalError_1 = require("../errors/CriticalError");
const UserPayment_1 = require("../models/UserPayment");
const PropertyService_1 = require("./PropertyService");
const InvoiceService_1 = require("./invoice/InvoiceService");
const BusinessError_1 = require("../errors/BusinessError");
const Utils_1 = require("../core/Utils");
const VoIPNumberAllocationService_1 = require("./VoIPNumberAllocationService");
class PaymentService {
    static async createPaymentSession(propertyId) {
        const property = await Property_1.Property.findById(propertyId);
        if (!property) {
            throw new CriticalError_1.CriticalError(`Property not found ${propertyId}`);
        }
        const user = (await User_1.User.findById(property.userId));
        Utils_1.Utils.throwCriticalIfNull(user, property.userId);
        if (property.subscriptionStatus === 'active') {
            // throw new BusinessError(ErrorCodes.SUBSCRIPTION_EXISTS);
        }
        return await StripeService_1.StripeService.createSubscriptionCheckoutSession({
            propertyId: propertyId,
            email: user.email,
            customerId: user.stripeCustomerId,
            successUrl: `${env_1.env.APP_BASE_DOMAIN}/properties/${propertyId}/details`, // TODO add a param to show a notification in FE
            cancelUrl: `${env_1.env.APP_BASE_DOMAIN}/properties/${propertyId}/details`,
            locale: 'ro'
        });
    }
    static async createAppSubscription(property, stripeSubscriptionId, validUntil, billingDetails) {
        const sub = await UserSubscription_1.UserSubscription.create({
            userId: property.userId,
            propertyId: property.id, // or property._id?.toString()
            stripeSubscriptionId,
            status: UserSubscription_1.UserSubscriptionStatus.Active, // app-side status
            stripeStatus: UserSubscription_1.StripeSubscriptionStatus.Active, // Stripe status snapshot
            billingDetails,
            type: 'paid',
            startedAt: Date.now(),
            validUntil, // your access-until timestamp (ms)
        });
        return sub;
    }
    static async handlePaymentSucceeded(invoice) {
        if (invoice.status !== 'paid') {
            throw new CriticalError_1.CriticalError("Invoice payment is not PAID");
        }
        const customerId = invoice.customer;
        const stripeSubscriptionId = invoice.parent?.subscription_details?.subscription;
        if (!stripeSubscriptionId) {
            throw new CriticalError_1.CriticalError("Subscription id not found on event");
        }
        const stripeSubscription = await StripeService_1.StripeService.getSubscription(stripeSubscriptionId);
        const propertyId = stripeSubscription.metadata.propertyId;
        if (!propertyId) {
            throw new CriticalError_1.CriticalError('PropertyId not found on the subscription');
        }
        const property = await Property_1.Property.findById(propertyId);
        if (!property) {
            throw new CriticalError_1.CriticalError(`Property not found ${propertyId}`);
        }
        const user = await User_1.User.findById(property.userId);
        if (!user) {
            throw new CriticalError_1.CriticalError(`User not found ${property.userId}`);
        }
        if (!user.stripeCustomerId) {
            user.stripeCustomerId = customerId;
            await user.save();
        }
        let currentPeriodEnd = stripeSubscription.items.data[0].current_period_end;
        const checkoutSession = await StripeService_1.StripeService.getCheckoutSession(stripeSubscriptionId);
        const addressObject = invoice.customer_address;
        if (!addressObject) {
            throw new CriticalError_1.CriticalError('Customer address not received on payment');
        }
        let subscription = await UserSubscription_1.UserSubscription.findOne({ stripeSubscriptionId });
        const companyData = PaymentService.extractCompanyData(checkoutSession);
        let sessionBillingDetails = {
            address: addressObject,
            companyName: companyData.companyName,
            companyTaxId: companyData.companyId
        };
        if (!subscription) {
            // it is the first payment
            subscription = await this.createAppSubscription(property, stripeSubscriptionId, currentPeriodEnd * 1000, sessionBillingDetails);
        }
        else {
            // it is a recurrent payment
            // TODO reset testing credits
            subscription.validUntil = currentPeriodEnd * 1000;
            subscription.status = UserSubscription_1.UserSubscriptionStatus.Active;
            subscription.graceExpiresAt = undefined;
            if (!subscription.billingDetails) {
                subscription.billingDetails = sessionBillingDetails;
            } // otherwise keep the same billing throughout cycles
            subscription = await subscription.save();
        }
        const invoiceBilling = subscription.billingDetails;
        console.log('INVOICE BILLING', invoiceBilling, sessionBillingDetails);
        const internalInvoice = await InvoiceService_1.InvoiceService.createInvoice({
            companyId: invoiceBilling.companyTaxId,
            companyName: invoiceBilling.companyName,
            fullName: invoice.customer_name,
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
        await UserPayment_1.UserPayment.create({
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
            paidAt: invoice.status_transitions.paid_at * 1000,
        });
        await PropertyService_1.PropertyService.activatePropertySubscription(propertyId);
    }
    static async restoreSubscription(subscriptionId) {
        // 1) Find our subscription
        const sub = await UserSubscription_1.UserSubscription.findById(subscriptionId);
        if (!sub) {
            throw new Error(`Subscription ${subscriptionId} not found`);
        }
        // If it's already active and not scheduled to cancel, nothing to do
        if (sub.status === UserSubscription_1.UserSubscriptionStatus.Active && !sub.cancelAtPeriodEnd) {
            return sub;
        }
        if (sub.status !== UserSubscription_1.UserSubscriptionStatus.ScheduledCancel) {
            throw new BusinessError_1.BusinessError('INVALID_SUBSCRIPTION_STATUS');
        }
        // 2) Invitation subscriptions are app-side only — just flip flags back
        if (sub.type === 'invitation') {
            sub.status = UserSubscription_1.UserSubscriptionStatus.Active;
            sub.cancelAtPeriodEnd = false;
            await sub.save();
            return sub;
        }
        // 3) Paid subscriptions — tell Stripe to stop canceling at period end
        try {
            const stripeSub = await StripeService_1.stripeInstance.subscriptions.update(sub.stripeSubscriptionId, {
                cancel_at_period_end: false,
            });
            if (stripeSub.status === 'canceled') {
                // Can't restore if Stripe already fully canceled it
                throw new Error('Stripe subscription is already canceled and cannot be restored');
            }
            // 4) Sync our app-side fields
            sub.status = UserSubscription_1.UserSubscriptionStatus.Active;
            sub.cancelAtPeriodEnd = false;
            sub.stripeStatus = stripeSub.status;
            // Keep current period end in sync (ms)
            const periodEnd = stripeSub.items?.data?.[0]?.current_period_end
                ? stripeSub.items.data[0].current_period_end * 1000
                : sub.currentPeriodEnd; // fallback if Stripe doesn’t return it for some reason
            sub.currentPeriodEnd = periodEnd;
            await sub.save();
            return sub;
        }
        catch (err) {
            // Bubble up a clear error
            throw new Error(`Failed to restore subscription ${subscriptionId}: ${err?.message || err}`);
        }
    }
    static async cancelSubscription(subscriptionId) {
        // 1. Get subscription from our DB
        const sub = await UserSubscription_1.UserSubscription.findById(subscriptionId);
        if (!sub) {
            throw new Error(`Subscription ${subscriptionId} not found`);
        }
        if (sub.type === 'invitation') {
            // stop it in 48 hrs
            sub.status = UserSubscription_1.UserSubscriptionStatus.ScheduledCancel;
            sub.currentPeriodEnd = new Date().getTime() + (1000 * 60 * 60 * 48); // 48 hrs
        }
        else {
            // real paid subscription
            let stripeSub;
            let stripeSubscription = await StripeService_1.stripeInstance.subscriptions.retrieve(sub.stripeSubscriptionId);
            if (stripeSubscription.status === 'active') {
                stripeSubscription = await StripeService_1.stripeInstance.subscriptions.update(sub.stripeSubscriptionId, {
                    cancel_at_period_end: true,
                });
            }
            sub.status = UserSubscription_1.UserSubscriptionStatus.ScheduledCancel;
            sub.cancelAtPeriodEnd = true;
            sub.currentPeriodEnd = stripeSubscription.items.data[0].current_period_end * 1000;
            sub.stripeStatus = stripeSubscription.status;
        }
        await sub.save();
        return sub;
    }
    static extractCompanyData(session) {
        const customFields = session.custom_fields || [];
        const companyName = customFields.find((field) => field.key === 'company_name')?.text?.value;
        const companyId = customFields.find((field) => field.key === 'cui')?.text?.value;
        return {
            companyName: companyName || undefined,
            companyId: companyId || undefined,
        };
    }
    static async handlePaymentFailed(invoice) {
        const stripeSubscriptionId = invoice.parent?.subscription_details?.subscription;
        const subscription = await UserSubscription_1.UserSubscription.findOne({ stripeSubscriptionId });
        const stripeSubscription = await StripeService_1.stripeInstance.subscriptions.retrieve(stripeSubscriptionId);
        const propertyId = stripeSubscription.metadata['propertyId'];
        if (!propertyId) {
            throw new CriticalError_1.CriticalError('The subscription does not have a propertyId metadata');
        }
        if (subscription) {
            // TODO notify the user
            subscription.status = UserSubscription_1.UserSubscriptionStatus.GracePeriod;
            await subscription.save();
            const property = (await Property_1.Property.findById(propertyId));
            property.subscriptionStatus = subscription.status;
            return;
        }
        else {
            // it is a first payment. This shouldn't really happen, because all the bad cards are rejecting the payment directly in FE
            return;
        }
    }
    static async handleDeletedSubscription(stripeSub) {
        // Find our app-side subscription by Stripe ID
        const sub = await UserSubscription_1.UserSubscription.findOne({
            stripeSubscriptionId: stripeSub.id,
        });
        // If we don't know this subscription, nothing to update
        if (!sub)
            return;
        // Mark as ended and clear any grace/cancel flags
        sub.status = UserSubscription_1.UserSubscriptionStatus.Ended;
        sub.cancelAtPeriodEnd = false;
        sub.graceExpiresAt = undefined;
        // Keep Stripe snapshot/status in sync
        sub.stripeStatus = stripeSub.status;
        const property = await Property_1.Property.findById(sub.propertyId);
        if (property) {
            property.subscriptionStatus = undefined;
            await property.save();
        }
        await VoIPNumberAllocationService_1.VoIPNumberAllocationService.deallocateNumberForProperty(property?.id);
        await sub.save();
    }
    static async getPastDuePaymentUrl(appSubscriptionId) {
        const sub = await UserSubscription_1.UserSubscription.findById(appSubscriptionId);
        if (!sub)
            throw new Error(`Subscription ${appSubscriptionId} not found`);
        if (sub.type === 'paid') {
            // stripe subscription
            // 1) Find latest open (or overdue) invoice for this subscription
            const list = await StripeService_1.stripeInstance.invoices.list({
                subscription: sub.stripeSubscriptionId,
                status: 'open', // open = not paid; includes past_due
                limit: 1,
            });
            let invoice = list.data[0];
            // If no open invoice yet (maybe still draft), try to grab the latest and finalize it
            if (!invoice) {
                const anyList = await StripeService_1.stripeInstance.invoices.list({
                    subscription: sub.stripeSubscriptionId,
                    limit: 1,
                });
                invoice = anyList.data[0];
                if (!invoice) {
                    // Fallback to billing portal so the user can update PMs and trigger a retry
                    const cust = (await User_1.User.findById(sub.userId));
                    const portal = await StripeService_1.stripeInstance.billingPortal.sessions.create({
                        customer: cust.stripeCustomerId,
                        return_url: `${env_1.env.APP_BASE_DOMAIN}/subscriptions`,
                    });
                    return portal.url;
                }
                if (invoice.status === 'draft') {
                    invoice = await StripeService_1.stripeInstance.invoices.finalizeInvoice(invoice.id);
                }
            }
            // 2) Ensure we have a payable hosted invoice page
            if (!invoice.hosted_invoice_url) {
                // If somehow missing, create a hosted link by finalizing or falling back
                if (invoice.status === 'draft') {
                    const finalized = await StripeService_1.stripeInstance.invoices.finalizeInvoice(invoice.id);
                    if (finalized.hosted_invoice_url)
                        return finalized.hosted_invoice_url;
                }
                // As a last resort, send them to the billing portal
                const cust = await User_1.User.findById(sub.userId);
                const portal = await StripeService_1.stripeInstance.billingPortal.sessions.create({
                    customer: cust?.stripeCustomerId,
                    return_url: `${env_1.env.APP_BASE_DOMAIN}/subscriptions`,
                });
                return portal.url;
            }
            return invoice.hosted_invoice_url;
        }
        else {
            // invitations
            const session = await this.createPaymentSession(sub.propertyId);
            return session.url;
        }
    }
}
exports.PaymentService = PaymentService;
