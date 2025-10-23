import { Request, Response } from 'express';
import {MailService} from "../services/MailService";

export class TestController {
    public static async sendEmail(req: Request, res: Response): Promise<void> {
        try {
            await MailService.sendConfirmEmail('luci@yahoo.com', 'Lucian Baciu', 'secretToken');
            res.json({ success: true, message: 'Test email sent successfully' });
        } catch (error) {
            console.error('Test email failed:', error);
            res.status(500).json({ success: false, error: 'Failed to send test email' });
        }
    }
}