"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JOB_PENDING_ALLOCATION = exports.JOB_SCAN_SUSPENDED = exports.JOB_SCAN_EXPIRED = void 0;
exports.startAgenda = startAgenda;
// src/jobs/agenda.ts
const agenda_1 = require("agenda");
const env_1 = require("../config/env");
const expired_subscriptions_job_1 = require("./expired-subscriptions-job");
const pending_allocation_job_1 = require("./pending-allocation-job");
const suspended_subscriptions_job_1 = require("./suspended-subscriptions-job");
exports.JOB_SCAN_EXPIRED = 'scan-expired-subscriptions';
exports.JOB_SCAN_SUSPENDED = 'scan-suspended-subscriptions';
exports.JOB_PENDING_ALLOCATION = 'pending-allocations';
async function startAgenda() {
    const agenda = new agenda_1.Agenda({
        db: { address: env_1.env.MONGO_URI, collection: 'agendaJobs' },
        processEvery: '30 seconds',
        defaultConcurrency: 1,
    });
    // Define jobs
    agenda.define(exports.JOB_SCAN_EXPIRED, { lockLifetime: 10 * 60 * 1000 }, async () => {
        await (0, expired_subscriptions_job_1.expiredSubscriptionsJob)();
    });
    agenda.define(exports.JOB_SCAN_SUSPENDED, { lockLifetime: 10 * 60 * 1000 }, async () => {
        await (0, suspended_subscriptions_job_1.suspendedSubscriptionsJob)();
    });
    agenda.define(exports.JOB_PENDING_ALLOCATION, { lockLifetime: 10 * 60 * 1000 }, async () => {
        await (0, pending_allocation_job_1.pendingAllocationJob)();
    });
    await agenda.start();
    // Schedules (cron; TZ like Quartz) min/hour/day/month/dayofWeek
    await agenda.every('0 3 * * *', exports.JOB_SCAN_EXPIRED, {}, { timezone: 'Europe/Bucharest' });
    await agenda.every('0 4 * * *', exports.JOB_SCAN_EXPIRED, {}, { timezone: 'Europe/Bucharest' });
    await agenda.every('* * * * *', exports.JOB_PENDING_ALLOCATION, {}, { timezone: 'Europe/Bucharest' });
    // Run once at startup (like an initial catch-up)
    await agenda.now(exports.JOB_SCAN_EXPIRED, {});
    await agenda.now(exports.JOB_SCAN_SUSPENDED, {});
    await agenda.now(exports.JOB_PENDING_ALLOCATION, {});
    // Graceful shutdown
    const stop = async () => { try {
        await agenda.stop();
    }
    finally {
        process.exit(0);
    } };
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
}
