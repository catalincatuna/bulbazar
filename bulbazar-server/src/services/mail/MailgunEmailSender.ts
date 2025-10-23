import { IEmailSender, EmailPayload } from './IEmailSender';
import formData from 'form-data';
import Mailgun from 'mailgun.js';
import {env} from "../../config/env";

const mailgun = new Mailgun(formData);
const mock_api_key = "mock-api-key";

export class MailgunEmailSender implements IEmailSender {
    private client = mailgun.client({
        username: 'api',
        key: mock_api_key,
    });

    async sendEmail(payload: EmailPayload): Promise<void> {
        try{
        await this.client.messages.create(mock_api_key as string, {
            from: `Your App <no-reply@${mock_api_key}>`,
            to: payload.to,
            subject: payload.subject,
            html: payload.html,
            text: payload.text,
        });
        console.log("Email sent successfully to ", payload.to);
        } catch (error) {
            console.error("Error sending email", error);
        }
    }
}