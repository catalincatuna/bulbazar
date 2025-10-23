import { AdminNotificationEvent } from "./NotificationService";
export declare class MailService {
    static sendConfirmEmail(to: string, name: string, token: string): Promise<void>;
    static sendContactUsResponseEmail(to: string): Promise<void>;
    static sendResetPasswordEmail(to: string, name: string, token: string): Promise<void>;
    static sendAdminEmail(email: string, eventType: AdminNotificationEvent, payload?: Record<string, any>): Promise<void>;
    private static sendEmail;
}
