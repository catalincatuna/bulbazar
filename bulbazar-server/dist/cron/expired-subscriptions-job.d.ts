/**
 * Stripe has a setting to mention what should happen when a subscription is past_due for all the tries (all fails).
 * We have set in the console that nothing should happen, meaning we have to manually scan and cancel the subscriptions that are expired.
 * Otherwise, stripe will cancel the subscriptions. We don't want that. We allow people to delay their payment 1 month (while in redirect mode only)
 */
export declare function expiredSubscriptionsJob(): Promise<void>;
