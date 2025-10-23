"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']),
    APP_BASE_DOMAIN: zod_1.z.string(),
    PORT: zod_1.z
        .string()
        .optional()
        .transform((val) => (val !== undefined ? Number(val) : undefined))
        .refine((val) => val === undefined || (!isNaN(val) && val > 0), {
        message: 'PORT must be a positive number if provided',
    }),
    MONGO_URI: zod_1.z.string().min(1),
    ZOHO_MAIL: zod_1.z.string(),
    ZOHO_PASSWORD: zod_1.z.string(),
    ADMIN_EMAILS: zod_1.z.string(),
    FRONTEND_URL: zod_1.z.string().min(1),
    JWT_SECRET: zod_1.z.string().min(1),
    MOCK_EMAILS: zod_1.z.enum(['true', 'false']).transform((val) => val === 'true'),
    GOOGLE_CLOUD_BUCKET_NAME: zod_1.z.string(),
    GOOGLE_APPLICATION_CREDENTIALS: zod_1.z.string(),
    OPENAI_API_KEY: zod_1.z.string(),
    TWILIO_ACCOUNT_SID: zod_1.z.string(),
    TWILIO_AUTH_TOKEN: zod_1.z.string(),
    TWILIO_VERIFY_SERVICE_SID: zod_1.z.string(),
    OPENAI_CALL_MODEL: zod_1.z.string(),
    STRIPE_PRICE_ID: zod_1.z.string(),
    STRIPE_SECRET_KEY: zod_1.z.string(),
    STRIPE_WEBHOOK_SECRET: zod_1.z.string(),
    STRIPE_RO_TAX_RATE: zod_1.z.string(),
    OBLIO_EMAIL: zod_1.z.string(),
    OBLIO_SECRET: zod_1.z.string(),
    OBLIO_CUI: zod_1.z.string(),
    OBLIO_INVOICE_SERIES: zod_1.z.string(),
    CHROME_WS_ENDPOINT: zod_1.z.string().optional(),
    PUPPETEER_WARMUP_ENABLED: zod_1.z.enum(['true', 'false']).optional().default('false').transform((val) => val === 'true'),
    PUPPETEER_WARMUP_COUNT: zod_1.z.string().optional().default('3').transform((val) => Number(val)),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error('❌ Invalid environment variables:');
    console.error(parsed.error.format());
    process.exit(1);
}
exports.env = parsed.data;
