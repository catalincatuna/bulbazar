import express, {ErrorRequestHandler} from 'express';
import cors from 'cors';
import 'dotenv/config';
import http from "http";
import {WebSocket, WebSocketServer} from "ws";
import { connectToMongoose } from './config/mongoose';
import { AuthController } from './controllers/AuthController';
import { UserController } from './controllers/UserController';
import { authenticateToken } from './middleware/authMiddleware';
import { requestLogger } from './middleware/loggerMiddleware';
import { TwilioController } from "./controllers/TwilioController";
import { WebSocketServerHandler } from "./handlers/WebSocketServerHandler";
import { PropertyController } from "./controllers/PropertyController";
import { WebRTCSessionController } from "./controllers/WebRTCSessionController";
import {env} from "./config/env";
import {TestController} from "./controllers/TestController";
import {ExternalPropertyController} from './controllers/ExternalPropertyController';
import multer from 'multer';
import {AdminPhoneNumbersController} from "./controllers/admin/AdminPhoneNumbersController";
import {AdminUsersController} from "./controllers/admin/AdminUsersController";
import {AdminPropertiesController} from "./controllers/admin/AdminPropertiesController";
import {AdminTicketsController} from "./controllers/admin/AdminTicketsController";
import {AdminDashboardController} from "./controllers/admin/AdminDashboardController";
import {PhoneVerificationController} from "./controllers/PhoneVerificationController";
import {StripeWebhooksController} from "./controllers/StripeWebhooksController";
import {PaymentController} from "./controllers/PaymentController";
import {SupportController} from "./controllers/SupportController";
import {ErrorHandler} from "./middleware/errorHandler";
import {AdminInvitationsController} from "./controllers/admin/AdminInvitationsController";
import AnalyticsController from './controllers/AnalyticsController';
import {TerminateCallSessionMonitor} from '@bulbazar/libs';
import {startAgenda} from "./cron/agenda";
import {TwilioSound} from "./core/twilio/TwilioSound";
import {TwilioSoundBank} from "./core/twilio/TwilioSoundBank";
import {PuppeteerBrowserPool} from "./services/PuppeteerBrowserPool";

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

const app = express();

startAgenda(); // starts scheduler inside the same process

const port = env.PORT || 3000;

const server = http.createServer(app);
const wss = new WebSocketServer({
  noServer: true // Important: We'll handle the upgrade manually
});

TwilioSoundBank.load(); // loads the sounds in memory and keep the ready

const upload = multer({storage: multer.memoryStorage()}); // or custom storage

app.use(requestLogger);

app.post('/api/public/stripe-webhooks', express.raw({ type: 'application/json' }), StripeWebhooksController.handleWebhook);

// Middleware
app.use(express.json());
app.use(cors({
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
app.use(authenticateToken);

// Admin VoIP Numbers Routes
app.get('/api/admin/phone-numbers', AdminPhoneNumbersController.list);
app.post('/api/admin/phone-numbers', AdminPhoneNumbersController.create);
app.put('/api/admin/phone-numbers/:id/deallocate', AdminPhoneNumbersController.deallocate);
app.delete('/api/admin/phone-numbers/:id', AdminPhoneNumbersController.delete);

// Admin Invitations
app.get('/api/admin/invitations', AdminInvitationsController.list);
app.post('/api/admin/invitations', AdminInvitationsController.create);
app.delete('/api/admin/invitations/:id', AdminInvitationsController.delete);

// Admin Users Routes
app.get('/api/admin/users', AdminUsersController.list);


// Admin Properties Routes
app.get('/api/admin/properties', AdminPropertiesController.list);

// Admin Tickets Routes
app.get('/api/admin/tickets', AdminTicketsController.list);


// Admin Dashboard Routes
app.get('/api/admin/dashboard/stats', AdminDashboardController.getStats);


// Auth Routes
app.post('/api/auth/register', AuthController.register);
app.post('/api/auth/login', AuthController.login);
app.post('/api/auth/oauth-login', AuthController.loginWithExternalProvider);
app.post('/api/auth/logout', AuthController.logout);
app.post('/api/auth/forgot-password', AuthController.forgotPassword);
app.post('/api/auth/reset-password', AuthController.resetPassword);
app.post('/api/auth/confirm-email', AuthController.confirmEmail);
app.post('/api/auth/update-password', AuthController.updatePassword);

// User Routes
app.get('/api/user/profile', UserController.getProfile);
app.post('/api/user/delete', UserController.deleteAccount);
app.post('/api/user/update-profile', UserController.updateProfile);
app.post('/api/user/update-trial-time', UserController.updateTrialTime);
app.post('/api/user/update-notifications', UserController.updateNotificationPreferences);

// Property Routes
app.get('/api/properties', PropertyController.getUserProperties);
app.post('/api/properties', PropertyController.createProperty);
app.get('/api/properties/:id', PropertyController.getPropertyById);
app.get('/api/properties/:id/phone-number', PropertyController.getPropertyPhoneNumber);
app.patch('/api/properties/:id', PropertyController.patchProperty);
app.delete('/api/properties/:id', PropertyController.deleteProperty);
// app.get('/api/properties/:id/transcripts', AnalyticsController.getPropertyTranscripts);
// app.get('/api/properties/:id/web-transcripts', AnalyticsController.getPropertyWebTranscripts);
app.post('/api/properties/:id/payment-session', PaymentController.createPaymentSession);
app.post('/api/properties/assign-phone', PropertyController.assignPhoneNumber);
// app.get('/api/properties/:id/analytics/voip', AnalyticsController.getVoipAnalytics);
// app.get('/api/properties/:id/analytics/web', AnalyticsController.getWebAnalytics);
app.get('/api/properties/:id/credits-warning', PropertyController.getPropertyCreditsWarningStatus);
app.post('/api/properties/:id/image', upload.single('file'), PropertyController.uploadThumbnail);
app.get('/api/external-properties/fetch', ExternalPropertyController.fetchExternalPropertyDetails);
app.post('/api/properties/:id/activate-invitation', PropertyController.activatePropertyWithInvitationCode);

// Analytics Routes
app.get('/api/analytics/voip/stats', AnalyticsController.getStatsAnalytics);
app.get('/api/analytics/web/stats', AnalyticsController.getWebStatsAnalytics);
app.get('/api/analytics/voip/transcripts', AnalyticsController.getUserVoipSessions);
app.get('/api/analytics/voip/transcript/:id', AnalyticsController.getUserVoipTranscriptData);
app.get('/api/analytics/web/transcripts', AnalyticsController.getUserWebTranscripts);
app.get('/api/analytics/voip/chart', AnalyticsController.getUserVoipChartData);
app.get('/api/analytics/web/chart', AnalyticsController.getUserWebChartData);


// WebrtcSession Routes
app.post("/api/webrtc-sessions", WebRTCSessionController.createWebrtcSession);
app.put("/api/webrtc-sessions/:id/started", WebRTCSessionController.setSessionStarted);
app.put("/api/webrtc-sessions/:id/closed", WebRTCSessionController.setSessionClosed);
app.put("/api/webrtc-sessions/:id/progress", WebRTCSessionController.setSessionProgress);
app.put("/api/webrtc-sessions/:id/messages", WebRTCSessionController.setSessionMessages);

// Twilio Routes
app.get("/api/twilio/twiml", TwilioController.twimlWs);
app.get('/api/public/test/email', TestController.sendEmail);

app.post('/api/phone-verification/start', PhoneVerificationController.startVerification);

// Protected Routes
app.get('/api/user/payments', PaymentController.getPayments);
app.get('/api/user/subscriptions', PaymentController.getSubscriptions);
app.post('/api/subscriptions/:id/cancel', PaymentController.cancelSubscription);
app.post('/api/subscriptions/:id/restore', PaymentController.restoreSubscription);
app.post('/api/subscriptions/:id/past-due-payment', PaymentController.getPastDuePaymentURL);

// Support Routes
app.get('/api/tickets', SupportController.getUserTickets);
app.get('/api/tickets/:id', SupportController.getTicketById);
app.put('/api/tickets/:id', SupportController.updateTicket);
app.patch('/api/tickets/:id/status', SupportController.updateTicketStatus);
app.delete('/api/tickets/:id', SupportController.deleteTicket);
app.post('/api/public/contact', SupportController.handleContactMessage);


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
  } else {
    console.log("Rejecting upgrade for unknown path:", path);
    socket.destroy();
  }
});

// Global error handler
app.use(ErrorHandler as ErrorRequestHandler);

// handle websocket connection
wss.on("connection", (webSocket: WebSocket, req) => {
  WebSocketServerHandler.handleTwilioCallConnection(webSocket);
});

connectToMongoose().then(async () => {
  // Warm up browser pool if enabled
  if (env.PUPPETEER_WARMUP_ENABLED) {
    try {
      const browserPool = PuppeteerBrowserPool.getInstance();
      await browserPool.warmup(env.PUPPETEER_WARMUP_COUNT);
    } catch (error) {
      console.error('Browser warmup failed, continuing without pre-warmed browsers:', error);
    }
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    console.log(`WebSocket server running on wss://localhost:${port}`);
  });
});
