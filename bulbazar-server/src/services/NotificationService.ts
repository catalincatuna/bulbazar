import {env} from "../config/env";
import {MailService} from "./MailService";

export enum AdminNotificationEvent {
    CONTACT_MESSAGE_RECEIVED,
    USER_UPDATE_ERROR,
    USER_REGISTERED,
    CRITICAL_ERROR,
    INTERNAL_ERROR,
}

export class NotificationService {

    static async notifyAdmins(event: AdminNotificationEvent, payload: any) {
        try {
            let adminEmails = env.ADMIN_EMAILS.split(',');
            const promises: Promise<any>[] = [];
            
            adminEmails.forEach(email => {
                promises.push(
                    MailService.sendAdminEmail(email.trim(), event, payload)
                        .catch(error => {
                            console.error(`Failed to send admin notification to ${email}:`, error);
                            // Don't re-throw - we want to continue with other emails
                        })
                );
            });
            
            await Promise.allSettled(promises); // Use allSettled instead of all to handle failures gracefully
        } catch (error) {
            console.error('NotificationService failed to send admin notifications:', error);
            // Don't re-throw - we don't want notification failures to crash the server
        }
    }

}