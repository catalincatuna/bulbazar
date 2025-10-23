/**
 * When a subscription cycle expires, stripe will try to charge again. If failed, the subscription will go in past_due status (redirect-calls mode for us).
 * If we fail to handle the stripe webhooks, the subscriptions would still remain active and still handle call.
 * This job is to double-verify that suspended transactions are properly set after the day they are past_due.
 */
export declare function suspendedSubscriptionsJob(): Promise<void>;
