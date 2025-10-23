"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const handlebars_1 = __importDefault(require("handlebars"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const mjml_1 = __importDefault(require("mjml"));
const MockEmailSender_1 = require("./mail/MockEmailSender");
const env_1 = require("../config/env");
const NotificationService_1 = require("./NotificationService");
const SmtpMailSender_1 = require("./mail/SmtpMailSender");
const emailSender = env_1.env.MOCK_EMAILS ? new MockEmailSender_1.MockEmailSender() : new SmtpMailSender_1.SmtpMailSender();
const layoutPath = path_1.default.join(process.cwd(), 'templates', 'emails', 'layout.mjml');
const layout = fs_1.default.readFileSync(layoutPath, 'utf-8');
const adminTemplates = {
    [NotificationService_1.AdminNotificationEvent.CONTACT_MESSAGE_RECEIVED]: { template: 'contact-message.mjml', title: 'Contact message received' },
    [NotificationService_1.AdminNotificationEvent.USER_REGISTERED]: { template: 'user-registered.mjml', title: 'New User registered' },
    [NotificationService_1.AdminNotificationEvent.INTERNAL_ERROR]: { template: 'internal-error.mjml', title: 'Internal Error!' },
    [NotificationService_1.AdminNotificationEvent.CRITICAL_ERROR]: { template: 'internal-error.mjml', title: 'Critical Error!' },
    [NotificationService_1.AdminNotificationEvent.USER_UPDATE_ERROR]: {
        template: '',
        title: ''
    }
};
class MailService {
    static async sendConfirmEmail(to, name, token) {
        const confirmationLink = env_1.env.APP_BASE_DOMAIN + "/confirm-email?token=" + token;
        await this.sendEmail(to, "Welcome to Our App", "confirm-email.body.mjml", {
            name: name,
            confirmation_link: confirmationLink,
        });
    }
    static async sendContactUsResponseEmail(to) {
        await this.sendEmail(to, "We've received your message", "contact-message-received.mjml", {});
    }
    static async sendResetPasswordEmail(to, name, token) {
        const resetPasswordLink = env_1.env.APP_BASE_DOMAIN + "/reset-password?token=" + token;
        await this.sendEmail(to, "Reset Your Password", "reset-password.body.mjml", {
            name: name,
            reset_password_link: resetPasswordLink,
        });
    }
    static async sendAdminEmail(email, eventType, payload) {
        let templateConfig = adminTemplates[eventType];
        await this.sendEmail(email.trim(), templateConfig.title, 'admin/' + templateConfig.template, payload);
    }
    static async sendEmail(to, subject, mjmlBodyTemplateFile, context) {
        const templatePath = path_1.default.join(process.cwd(), "templates", "emails", mjmlBodyTemplateFile);
        const bodyMjmlRaw = fs_1.default.readFileSync(templatePath, "utf-8");
        // Render the body with context
        const bodyTemplate = handlebars_1.default.compile(bodyMjmlRaw);
        const renderedBody = bodyTemplate(context || {});
        // Inject body into layout
        const layoutTemplate = handlebars_1.default.compile(layout);
        const mergedMjml = layoutTemplate({ body: renderedBody });
        // Compile to HTML
        const html = (0, mjml_1.default)(mergedMjml).html;
        // Send the email
        await emailSender.sendEmail({ to, subject, html });
    }
}
exports.MailService = MailService;
