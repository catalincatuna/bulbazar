import { EmailPayload, IEmailSender } from "./IEmailSender";
export declare class SmtpMailSender implements IEmailSender {
    private transporter;
    constructor();
    private verifyConnection;
    sendEmail(payload: EmailPayload): Promise<void>;
}
