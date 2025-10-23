"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorHandler = ErrorHandler;
const BusinessError_1 = require("../errors/BusinessError");
const CriticalError_1 = require("../errors/CriticalError");
const NotificationService_1 = require("../services/NotificationService");
const GenericValidator_1 = require("../core/validator/GenericValidator");
function ErrorHandler(err, req, res, next) {
    if (err instanceof BusinessError_1.BusinessError) {
        return res.status(503).json({ status: 503, code: err.code });
    }
    if (err instanceof CriticalError_1.CriticalError) {
        // Log if needed
        console.error('Critical error:', err);
        NotificationService_1.NotificationService.notifyAdmins(NotificationService_1.AdminNotificationEvent.CRITICAL_ERROR, { error: err.message });
        return res.status(500).json({ error: 'A critical server error occurred.' });
    }
    if (err instanceof GenericValidator_1.ValidationError) {
        res.status(400).json(err.issues);
    }
    // Catch-all
    console.error('Unexpected error:', err);
    NotificationService_1.NotificationService.notifyAdmins(NotificationService_1.AdminNotificationEvent.INTERNAL_ERROR, { error: err.message });
    return res.status(500).json({ error: 'An unexpected error occurred.' });
}
