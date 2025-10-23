"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.twilioClient = void 0;
const twilio_1 = __importDefault(require("twilio"));
const env_1 = require("../../config/env");
const accountSid = env_1.env.TWILIO_ACCOUNT_SID || "";
const authToken = env_1.env.TWILIO_AUTH_TOKEN || "";
if (!accountSid || !authToken) {
    throw new Error("Missing Twilio credentials.");
}
exports.twilioClient = (0, twilio_1.default)(accountSid, authToken);
