import twilio from "twilio";
import {env} from "../../config/env";

const accountSid = env.TWILIO_ACCOUNT_SID || "";
const authToken = env.TWILIO_AUTH_TOKEN || "";

if (!accountSid || !authToken) {
    throw new Error("Missing Twilio credentials.");
}

export const twilioClient = twilio(accountSid, authToken);