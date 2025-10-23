"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessError = void 0;
class BusinessError extends Error {
    constructor(code, message) {
        super(message);
        this.code = code;
        this.name = this.constructor.name;
        // This ensures the stack trace is properly captured
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.BusinessError = BusinessError;
