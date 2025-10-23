"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = exports.AdminNotificationEvent = void 0;
const env_1 = require("../config/env");
const MailService_1 = require("./MailService");
var AdminNotificationEvent;
(function (AdminNotificationEvent) {
    AdminNotificationEvent[AdminNotificationEvent["CONTACT_MESSAGE_RECEIVED"] = 0] = "CONTACT_MESSAGE_RECEIVED";
    AdminNotificationEvent[AdminNotificationEvent["USER_UPDATE_ERROR"] = 1] = "USER_UPDATE_ERROR";
    AdminNotificationEvent[AdminNotificationEvent["USER_REGISTERED"] = 2] = "USER_REGISTERED";
    AdminNotificationEvent[AdminNotificationEvent["CRITICAL_ERROR"] = 3] = "CRITICAL_ERROR";
    AdminNotificationEvent[AdminNotificationEvent["INTERNAL_ERROR"] = 4] = "INTERNAL_ERROR";
})(AdminNotificationEvent || (exports.AdminNotificationEvent = AdminNotificationEvent = {}));
class NotificationService {
    static async notifyAdmins(event, payload) {
        try {
            let adminEmails = env_1.env.ADMIN_EMAILS.split(',');
            const promises = [];
            adminEmails.forEach(email => {
                promises.push(MailService_1.MailService.sendAdminEmail(email.trim(), event, payload)
                    .catch(error => {
                    console.error(`Failed to send admin notification to ${email}:`, error);
                    // Don't re-throw - we want to continue with other emails
                }));
            });
            await Promise.allSettled(promises); // Use allSettled instead of all to handle failures gracefully
        }
        catch (error) {
            console.error('NotificationService failed to send admin notifications:', error);
            // Don't re-throw - we don't want notification failures to crash the server
        }
    }
}
exports.NotificationService = NotificationService;
