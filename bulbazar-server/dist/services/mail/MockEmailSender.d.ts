import { IEmailSender, EmailPayload } from './IEmailSender';
export declare class MockEmailSender implements IEmailSender {
    sendEmail(payload: EmailPayload): Promise<void>;
}
