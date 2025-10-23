import {IUserSubscription, UserSubscription, UserSubscriptionStatus} from "../models/UserSubscription";
import {VoIPNumberAllocationService} from "../services/VoIPNumberAllocationService";
import {IProperty, Property} from "../models/Property";

const _1DAY = 24 *  60 * 60 * 1000;

/**
 * When a subscription cycle expires, stripe will try to charge again. If failed, the subscription will go in past_due status (redirect-calls mode for us).
 * If we fail to handle the stripe webhooks, the subscriptions would still remain active and still handle call.
 * This job is to double-verify that suspended transactions are properly set after the day they are past_due.
 */
export async function suspendedSubscriptionsJob() {
    console.log('======= Started suspended subscriptions job');

    const now = Date.now();
    let subscriptions: IUserSubscription[] = await UserSubscription.find({
        status: UserSubscriptionStatus.Active,
        validUntil: { $lt: now - _1DAY}, // 1 day delay
    });

    subscriptions.forEach(sub => {
        markSubscriptionAsGracePeriod(sub);
        updatePropertyStatus(sub);
    });

}

const markSubscriptionAsGracePeriod = async (sub: IUserSubscription) => {
    sub.status = UserSubscriptionStatus.GracePeriod;
    sub.graceExpiresAt = sub.validUntil + _1DAY * 30;
    await sub.save();
}

const updatePropertyStatus = async (subscription: IUserSubscription) => {
    const property: IProperty = (await Property.findById(subscription.propertyId))!;
    property.subscriptionStatus = subscription.status;
    await property.save();
}