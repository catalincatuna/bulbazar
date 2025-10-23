"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
require("dotenv/config");
const http_1 = __importDefault(require("http"));
const ws_1 = require("ws");
const mongoose_1 = require("./config/mongoose");
const AuthController_1 = require("./controllers/AuthController");
const UserController_1 = require("./controllers/UserController");
const authMiddleware_1 = require("./middleware/authMiddleware");
const loggerMiddleware_1 = require("./middleware/loggerMiddleware");
const TwilioController_1 = require("./controllers/TwilioController");
const WebSocketServerHandler_1 = require("./handlers/WebSocketServerHandler");
const PropertyController_1 = require("./controllers/PropertyController");
const WebRTCSessionController_1 = require("./controllers/WebRTCSessionController");
const env_1 = require("./config/env");
const TestController_1 = require("./controllers/TestController");
const ExternalPropertyController_1 = require("./controllers/ExternalPropertyController");
const multer_1 = __importDefault(require("multer"));
const AdminPhoneNumbersController_1 = require("./controllers/admin/AdminPhoneNumbersController");
const AdminUsersController_1 = require("./controllers/admin/AdminUsersController");
const AdminPropertiesController_1 = require("./controllers/admin/AdminPropertiesController");
const AdminTicketsController_1 = require("./controllers/admin/AdminTicketsController");
const AdminDashboardController_1 = require("./controllers/admin/AdminDashboardController");
const PhoneVerificationController_1 = require("./controllers/PhoneVerificationController");
const StripeWebhooksController_1 = require("./controllers/StripeWebhooksController");
const PaymentController_1 = require("./controllers/PaymentController");
const SupportController_1 = require("./controllers/SupportController");
const errorHandler_1 = require("./middleware/errorHandler");
const AdminInvitationsController_1 = require("./controllers/admin/AdminInvitationsController");
const AnalyticsController_1 = __importDefault(require("./controllers/AnalyticsController"));
const agenda_1 = require("./cron/agenda");
const TwilioSoundBank_1 = require("./core/twilio/TwilioSoundBank");
const PuppeteerBrowserPool_1 = require("./services/PuppeteerBrowserPool");
// Global error handlers to prevent server hanging
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit the process, just log the error
});
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    // Only exit on truly critical errors, not email failures
    if (error.message.includes('Email send failed')) {
        console.error('Email error caught, continuing server operation');
        return;
    }
    console.error('Critical uncaught exception, exiting...');
    process.exit(1);
});
const app = (0, express_1.default)();
(0, agenda_1.startAgenda)(); // starts scheduler inside the same process
const port = env_1.env.PORT || 3000;
const server = http_1.default.createServer(app);
const wss = new ws_1.WebSocketServer({
    noServer: true // Important: We'll handle the upgrade manually
});
TwilioSoundBank_1.TwilioSoundBank.load(); // loads the sounds in memory and keep the ready
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() }); // or custom storage
app.use(loggerMiddleware_1.requestLogger);
app.post('/api/public/stripe-webhooks', express_1.default.raw({ type: 'application/json' }), StripeWebhooksController_1.StripeWebhooksController.handleWebhook);
// Middleware
app.use(express_1.default.json());
app.use((0, cors_1.default)({
    origin: 'http://localhost:5173', // Your frontend URL
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Range']
}));
app.use((req, res, next) => {
    res.header('Access-Control-Expose-Headers', 'Content-Range');
    next();
});
// Apply authentication middleware globally
app.use(authMiddleware_1.authenticateToken);
// Admin VoIP Numbers Routes
app.get('/api/admin/phone-numbers', AdminPhoneNumbersController_1.AdminPhoneNumbersController.list);
app.post('/api/admin/phone-numbers', AdminPhoneNumbersController_1.AdminPhoneNumbersController.create);
app.put('/api/admin/phone-numbers/:id/deallocate', AdminPhoneNumbersController_1.AdminPhoneNumbersController.deallocate);
app.delete('/api/admin/phone-numbers/:id', AdminPhoneNumbersController_1.AdminPhoneNumbersController.delete);
// Admin Invitations
app.get('/api/admin/invitations', AdminInvitationsController_1.AdminInvitationsController.list);
app.post('/api/admin/invitations', AdminInvitationsController_1.AdminInvitationsController.create);
app.delete('/api/admin/invitations/:id', AdminInvitationsController_1.AdminInvitationsController.delete);
// Admin Users Routes
app.get('/api/admin/users', AdminUsersController_1.AdminUsersController.list);
// Admin Properties Routes
app.get('/api/admin/properties', AdminPropertiesController_1.AdminPropertiesController.list);
// Admin Tickets Routes
app.get('/api/admin/tickets', AdminTicketsController_1.AdminTicketsController.list);
// Admin Dashboard Routes
app.get('/api/admin/dashboard/stats', AdminDashboardController_1.AdminDashboardController.getStats);
// Auth Routes
app.post('/api/auth/register', AuthController_1.AuthController.register);
app.post('/api/auth/login', AuthController_1.AuthController.login);
app.post('/api/auth/oauth-login', AuthController_1.AuthController.loginWithExternalProvider);
app.post('/api/auth/logout', AuthController_1.AuthController.logout);
app.post('/api/auth/forgot-password', AuthController_1.AuthController.forgotPassword);
app.post('/api/auth/reset-password', AuthController_1.AuthController.resetPassword);
app.post('/api/auth/confirm-email', AuthController_1.AuthController.confirmEmail);
app.post('/api/auth/update-password', AuthController_1.AuthController.updatePassword);
// User Routes
app.get('/api/user/profile', UserController_1.UserController.getProfile);
app.post('/api/user/delete', UserController_1.UserController.deleteAccount);
app.post('/api/user/update-profile', UserController_1.UserController.updateProfile);
app.post('/api/user/update-trial-time', UserController_1.UserController.updateTrialTime);
app.post('/api/user/update-notifications', UserController_1.UserController.updateNotificationPreferences);
// Property Routes
app.get('/api/properties', PropertyController_1.PropertyController.getUserProperties);
app.post('/api/properties', PropertyController_1.PropertyController.createProperty);
app.get('/api/properties/:id', PropertyController_1.PropertyController.getPropertyById);
app.get('/api/properties/:id/phone-number', PropertyController_1.PropertyController.getPropertyPhoneNumber);
app.patch('/api/properties/:id', PropertyController_1.PropertyController.patchProperty);
app.delete('/api/properties/:id', PropertyController_1.PropertyController.deleteProperty);
// app.get('/api/properties/:id/transcripts', AnalyticsController.getPropertyTranscripts);
// app.get('/api/properties/:id/web-transcripts', AnalyticsController.getPropertyWebTranscripts);
app.post('/api/properties/:id/payment-session', PaymentController_1.PaymentController.createPaymentSession);
app.post('/api/properties/assign-phone', PropertyController_1.PropertyController.assignPhoneNumber);
// app.get('/api/properties/:id/analytics/voip', AnalyticsController.getVoipAnalytics);
// app.get('/api/properties/:id/analytics/web', AnalyticsController.getWebAnalytics);
app.get('/api/properties/:id/credits-warning', PropertyController_1.PropertyController.getPropertyCreditsWarningStatus);
app.post('/api/properties/:id/image', upload.single('file'), PropertyController_1.PropertyController.uploadThumbnail);
app.get('/api/external-properties/fetch', ExternalPropertyController_1.ExternalPropertyController.fetchExternalPropertyDetails);
app.post('/api/properties/:id/activate-invitation', PropertyController_1.PropertyController.activatePropertyWithInvitationCode);
// Analytics Routes
app.get('/api/analytics/voip/stats', AnalyticsController_1.default.getStatsAnalytics);
app.get('/api/analytics/web/stats', AnalyticsController_1.default.getWebStatsAnalytics);
app.get('/api/analytics/voip/transcripts', AnalyticsController_1.default.getUserVoipSessions);
app.get('/api/analytics/voip/transcript/:id', AnalyticsController_1.default.getUserVoipTranscriptData);
app.get('/api/analytics/web/transcripts', AnalyticsController_1.default.getUserWebTranscripts);
app.get('/api/analytics/voip/chart', AnalyticsController_1.default.getUserVoipChartData);
app.get('/api/analytics/web/chart', AnalyticsController_1.default.getUserWebChartData);
// WebrtcSession Routes
app.post("/api/webrtc-sessions", WebRTCSessionController_1.WebRTCSessionController.createWebrtcSession);
app.put("/api/webrtc-sessions/:id/started", WebRTCSessionController_1.WebRTCSessionController.setSessionStarted);
app.put("/api/webrtc-sessions/:id/closed", WebRTCSessionController_1.WebRTCSessionController.setSessionClosed);
app.put("/api/webrtc-sessions/:id/progress", WebRTCSessionController_1.WebRTCSessionController.setSessionProgress);
app.put("/api/webrtc-sessions/:id/messages", WebRTCSessionController_1.WebRTCSessionController.setSessionMessages);
// Twilio Routes
app.get("/api/twilio/twiml", TwilioController_1.TwilioController.twimlWs);
app.get('/api/public/test/email', TestController_1.TestController.sendEmail);
app.post('/api/phone-verification/start', PhoneVerificationController_1.PhoneVerificationController.startVerification);
// Protected Routes
app.get('/api/user/payments', PaymentController_1.PaymentController.getPayments);
app.get('/api/user/subscriptions', PaymentController_1.PaymentController.getSubscriptions);
app.post('/api/subscriptions/:id/cancel', PaymentController_1.PaymentController.cancelSubscription);
app.post('/api/subscriptions/:id/restore', PaymentController_1.PaymentController.restoreSubscription);
app.post('/api/subscriptions/:id/past-due-payment', PaymentController_1.PaymentController.getPastDuePaymentURL);
// Support Routes
app.get('/api/tickets', SupportController_1.SupportController.getUserTickets);
app.get('/api/tickets/:id', SupportController_1.SupportController.getTicketById);
app.put('/api/tickets/:id', SupportController_1.SupportController.updateTicket);
app.patch('/api/tickets/:id/status', SupportController_1.SupportController.updateTicketStatus);
app.delete('/api/tickets/:id', SupportController_1.SupportController.deleteTicket);
app.post('/api/public/contact', SupportController_1.SupportController.handleContactMessage);
app.get('/', (_req, res) => {
    res.send('Hello, TypeScript + Express!');
});
// Handle WebSocket upgrade
server.on('upgrade', (request, socket, head) => {
    console.log('websocket upgrade received');
    const url = new URL(request.url || "", `http://${request.headers.host}`);
    const path = url.pathname;
    if (path === "/api/public/twilio/call") {
        console.log("Upgrading to WebSocket for Twilio call");
        wss.handleUpgrade(request, socket, head, (ws) => {
            wss.emit('connection', ws, request);
        });
    }
    else {
        console.log("Rejecting upgrade for unknown path:", path);
        socket.destroy();
    }
});
// Global error handler
app.use(errorHandler_1.ErrorHandler);
// handle websocket connection
wss.on("connection", (webSocket, req) => {
    WebSocketServerHandler_1.WebSocketServerHandler.handleTwilioCallConnection(webSocket);
});
(0, mongoose_1.connectToMongoose)().then(async () => {
    // Warm up browser pool if enabled
    if (env_1.env.PUPPETEER_WARMUP_ENABLED) {
        try {
            const browserPool = PuppeteerBrowserPool_1.PuppeteerBrowserPool.getInstance();
            await browserPool.warmup(env_1.env.PUPPETEER_WARMUP_COUNT);
        }
        catch (error) {
            console.error('Browser warmup failed, continuing without pre-warmed browsers:', error);
        }
    }
    server.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
        console.log(`WebSocket server running on wss://localhost:${port}`);
    });
});
