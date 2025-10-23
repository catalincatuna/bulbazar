"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expiredSubscriptionsJob = expiredSubscriptionsJob;
const UserSubscription_1 = require("../models/UserSubscription");
const VoIPNumberAllocationService_1 = require("../services/VoIPNumberAllocationService");
const Property_1 = require("../models/Property");
const _30DAYS = 30 * 24 * 60 * 60 * 1000;
/**
 * Stripe has a setting to mention what should happen when a subscription is past_due for all the tries (all fails).
 * We have set in the console that nothing should happen, meaning we have to manually scan and cancel the subscriptions that are expired.
 * Otherwise, stripe will cancel the subscriptions. We don't want that. We allow people to delay their payment 1 month (while in redirect mode only)
 */
async function expiredSubscriptionsJob() {
    console.log('======= Started expired subscrionts job');
    const now = Date.now();
    let subscriptions = await UserSubscription_1.UserSubscription.find({
        status: UserSubscription_1.UserSubscriptionStatus.GracePeriod,
        validUntil: { $lt: now - _30DAYS },
    });
    console.log('======= Expired subscriptions to mark:', subscriptions.length);
    subscriptions.forEach(sub => {
        markSubscriptionAsExpired(sub);
        updatePropertyStatusAndDeallocate(sub);
    });
}
const markSubscriptionAsExpired = async (sub) => {
    sub.status = UserSubscription_1.UserSubscriptionStatus.Ended;
    await sub.save();
};
const updatePropertyStatusAndDeallocate = async (subscription) => {
    const property = (await Property_1.Property.findById(subscription.propertyId));
    property.subscriptionStatus = subscription.status;
    property.phoneAllocationStatus = 'no_allocation';
    await VoIPNumberAllocationService_1.VoIPNumberAllocationService.deallocateNumberForProperty(property.id);
    await property.save();
};
