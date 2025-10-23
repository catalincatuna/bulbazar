"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmtpMailSender = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = require("../../config/env");
class SmtpMailSender {
    constructor() {
        this.transporter = nodemailer_1.default.createTransport({
            host: 'smtppro.zoho.com', // or 'smtp.zoho.com' depending on your region
            port: 465,
            secure: true,
            auth: {
                user: env_1.env.ZOHO_MAIL,
                pass: env_1.env.ZOHO_PASSWORD,
            },
        });
        this.verifyConnection();
    }
    async verifyConnection() {
        try {
            await this.transporter.verify();
            console.log('✅ SMTP connection successful — auth and config are valid');
        }
        catch (err) {
            console.error('❌ SMTP verification failed:', err);
        }
    }
    async sendEmail(payload) {
        const mailOptions = {
            from: env_1.env.ZOHO_MAIL,
            to: payload.to,
            subject: payload.subject,
            html: payload.html,
            text: payload.text,
        };
        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('📧 Email sent:', info.messageId);
        }
        catch (error) {
            console.error('❌ Email send failed:', error);
            throw error;
        }
    }
}
exports.SmtpMailSender = SmtpMailSender;
