"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.suspendedSubscriptionsJob = suspendedSubscriptionsJob;
const UserSubscription_1 = require("../models/UserSubscription");
const Property_1 = require("../models/Property");
const _1DAY = 24 * 60 * 60 * 1000;
/**
 * When a subscription cycle expires, stripe will try to charge again. If failed, the subscription will go in past_due status (redirect-calls mode for us).
 * If we fail to handle the stripe webhooks, the subscriptions would still remain active and still handle call.
 * This job is to double-verify that suspended transactions are properly set after the day they are past_due.
 */
async function suspendedSubscriptionsJob() {
    console.log('======= Started suspended subscriptions job');
    const now = Date.now();
    let subscriptions = await UserSubscription_1.UserSubscription.find({
        status: UserSubscription_1.UserSubscriptionStatus.Active,
        validUntil: { $lt: now - _1DAY }, // 1 day delay
    });
    subscriptions.forEach(sub => {
        markSubscriptionAsGracePeriod(sub);
        updatePropertyStatus(sub);
    });
}
const markSubscriptionAsGracePeriod = async (sub) => {
    sub.status = UserSubscription_1.UserSubscriptionStatus.GracePeriod;
    sub.graceExpiresAt = sub.validUntil + _1DAY * 30;
    await sub.save();
};
const updatePropertyStatus = async (subscription) => {
    const property = (await Property_1.Property.findById(subscription.propertyId));
    property.subscriptionStatus = subscription.status;
    await property.save();
};
