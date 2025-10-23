"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Utils = void 0;
const CriticalError_1 = require("../errors/CriticalError");
class Utils {
    static requireNonNulls(...values) {
        for (let i = 0; i < values.length; i++) {
            if (values[i] === null || values[i] === undefined) {
                throw new Error(`Value at index ${i} must not be null or undefined`);
            }
        }
    }
    static someIsNull(...values) {
        for (let i = 0; i < values.length; i++) {
            if (values[i] === '' || values[i] === null || values[i] === undefined) {
                return true;
            }
        }
        return false;
    }
    static throwCriticalIfNull(object, id) {
        if (!object) {
            console.error(`Empty object ${id}`);
            throw new CriticalError_1.CriticalError(`Object is empty ${id}`);
        }
    }
    static cleanJsonResponse(response) {
        let cleaned = response.trim();
        // Remove markdown code blocks
        if (cleaned.startsWith('```json')) {
            cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        }
        else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }
        return cleaned;
    }
}
exports.Utils = Utils;
