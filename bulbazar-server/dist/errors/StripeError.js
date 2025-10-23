"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeError = void 0;
class StripeError extends Error {
    constructor(message, code = 'STRIPE_ERROR') {
        super(message);
        this.code = code;
        this.name = 'STRIPE_ERROR';
    }
}
exports.StripeError = StripeError;
