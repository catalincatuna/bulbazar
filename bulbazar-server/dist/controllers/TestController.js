"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestController = void 0;
const MailService_1 = require("../services/MailService");
class TestController {
    static async sendEmail(req, res) {
        try {
            await MailService_1.MailService.sendConfirmEmail('luci@yahoo.com', 'Lucian Baciu', 'secretToken');
            res.json({ success: true, message: 'Test email sent successfully' });
        }
        catch (error) {
            console.error('Test email failed:', error);
            res.status(500).json({ success: false, error: 'Failed to send test email' });
        }
    }
}
exports.TestController = TestController;
