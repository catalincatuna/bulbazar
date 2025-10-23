export enum SubscriptionStatus {
    Active = "active",                 // billing ok, full access
    ScheduledCancel = "scheduled_cancel", // cancel_at_period_end=true, still active until currentPeriodEnd
    GracePeriod = "grace_period",      // renewal failed; app grants 30 days of redirects
    Ended = "ended",                   // access revoked & phone number deallocated
}