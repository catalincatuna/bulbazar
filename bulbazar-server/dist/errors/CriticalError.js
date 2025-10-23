"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CriticalError = void 0;
class CriticalError extends Error {
    constructor(message, code = 'CRITICAL_ERROR') {
        super(message);
        this.code = code;
        this.name = 'CriticalError';
    }
}
exports.CriticalError = CriticalError;
