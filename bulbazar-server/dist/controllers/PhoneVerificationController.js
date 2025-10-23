"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PhoneVerificationController = void 0;
const twilio_1 = __importDefault(require("twilio"));
const env_1 = require("../config/env");
const accountSid = env_1.env.TWILIO_ACCOUNT_SID || "";
const authToken = env_1.env.TWILIO_AUTH_TOKEN || "";
const verifyServiceSid = env_1.env.TWILIO_VERIFY_SERVICE_SID || "";
if (!accountSid || !authToken || !verifyServiceSid) {
    throw new Error("Missing Twilio configuration in environment variables.");
}
const client = (0, twilio_1.default)(accountSid, authToken);
class PhoneVerificationController {
    static async startVerification(req, res) {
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
        }
        catch (error) {
            console.error("Start verification error:", error);
            res.status(500).json({ error: "Failed to send verification code." });
        }
    }
}
exports.PhoneVerificationController = PhoneVerificationController;
