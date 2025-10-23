"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailgunEmailSender = void 0;
const form_data_1 = __importDefault(require("form-data"));
const mailgun_js_1 = __importDefault(require("mailgun.js"));
const mailgun = new mailgun_js_1.default(form_data_1.default);
const mock_api_key = "mock-api-key";
class MailgunEmailSender {
    constructor() {
        this.client = mailgun.client({
            username: 'api',
            key: mock_api_key,
        });
    }
    async sendEmail(payload) {
        try {
            await this.client.messages.create(mock_api_key, {
                from: `Your App <no-reply@${mock_api_key}>`,
                to: payload.to,
                subject: payload.subject,
                html: payload.html,
                text: payload.text,
            });
            console.log("Email sent successfully to ", payload.to);
        }
        catch (error) {
            console.error("Error sending email", error);
        }
    }
}
exports.MailgunEmailSender = MailgunEmailSender;
