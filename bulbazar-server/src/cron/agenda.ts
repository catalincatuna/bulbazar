// src/jobs/agenda.ts
import { Agenda } from 'agenda';
import {env} from "../config/env";
import {expiredSubscriptionsJob} from "./expired-subscriptions-job";
import {pendingAllocationJob} from "./pending-allocation-job";
import {suspendedSubscriptionsJob} from "./suspended-subscriptions-job";

export const JOB_SCAN_EXPIRED = 'scan-expired-subscriptions';
export const JOB_SCAN_SUSPENDED = 'scan-suspended-subscriptions';
export const JOB_PENDING_ALLOCATION = 'pending-allocations';

export async function startAgenda() {
    const agenda = new Agenda({
        db: { address: env.MONGO_URI, collection: 'agendaJobs' },
        processEvery: '30 seconds',
        defaultConcurrency: 1,
    });

    // Define jobs
    agenda.define(JOB_SCAN_EXPIRED, { lockLifetime: 10 * 60 * 1000 }, async () => {
        await expiredSubscriptionsJob();
    });
    agenda.define(JOB_SCAN_SUSPENDED, {lockLifetime: 10 * 60 * 1000}, async () => {
        await suspendedSubscriptionsJob();
    })
    agenda.define(JOB_PENDING_ALLOCATION, {lockLifetime: 10 * 60 * 1000}, async () => {
        await pendingAllocationJob();
    });

    await agenda.start();

    // Schedules (cron; TZ like Quartz) min/hour/day/month/dayofWeek
    await agenda.every('0 3 * * *', JOB_SCAN_EXPIRED, {}, { timezone: 'Europe/Bucharest' });
    await agenda.every('0 4 * * *', JOB_SCAN_EXPIRED, {}, { timezone: 'Europe/Bucharest' });
    await agenda.every('* * * * *', JOB_PENDING_ALLOCATION, {}, { timezone: 'Europe/Bucharest' });

    // Run once at startup (like an initial catch-up)
    await agenda.now(JOB_SCAN_EXPIRED, {});
    await agenda.now(JOB_SCAN_SUSPENDED, {});
    await agenda.now(JOB_PENDING_ALLOCATION, {});

    // Graceful shutdown
    const stop = async () => { try { await agenda.stop(); } finally { process.exit(0); } };
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
}
