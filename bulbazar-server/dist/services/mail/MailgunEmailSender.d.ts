import { IEmailSender, EmailPayload } from './IEmailSender';
export declare class MailgunEmailSender implements IEmailSender {
    private client;
    sendEmail(payload: EmailPayload): Promise<void>;
}
