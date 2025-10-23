import { Request, Response } from "express";
import twilio from "twilio";
import {env} from "../config/env";

const accountSid = env.TWILIO_ACCOUNT_SID || "";
const authToken = env.TWILIO_AUTH_TOKEN || "";
const verifyServiceSid = env.TWILIO_VERIFY_SERVICE_SID || "";

if (!accountSid || !authToken || !verifyServiceSid) {
    throw new Error("Missing Twilio configuration in environment variables.");
}

const client = twilio(accountSid, authToken);

export class PhoneVerificationController {

    static async startVerification(req: Request, res: Response): Promise<void> {
        const { phoneNumber } = req.body;

        if (!phoneNumber) {
            res.status(400).json({ error: "Phone number is required." });
            return;
        }

        try {
            await client.verify
                .v2.services(verifyServiceSid)
                .verifications.create({ to: phoneNumber, channel: "sms" });

            res.status(200).json({ message: "Verification code sent" });
        } catch (error) {
            console.error("Start verification error:", error);
            res.status(500).json({ error: "Failed to send verification code." });
        }
    }

}
