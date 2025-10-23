"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenericValidator = exports.ValidationError = void 0;
// validators.ts
const zod_1 = require("zod");
class ValidationError extends Error {
    constructor(issues, message = "VALIDATION_ERROR") {
        super(message);
        this.status = 400;
        this.name = "ValidationError";
        this.issues = issues;
    }
}
exports.ValidationError = ValidationError;
class GenericValidator {
    /** Build a Zod object from per-field rules. */
    static buildSchema(rules, opts = {}) {
        let schema = zod_1.z.object(rules);
        if (opts.partial)
            schema = schema.partial();
        schema = schema.strip();
        return schema;
    }
    /** Collect errors: never throws. */
    static validate(object, rules, opts) {
        const result = this.buildSchema(rules, opts).safeParse(object);
        if (result.success)
            return { ok: true, data: result.data };
        const issues = result.error.issues.map(i => ({
            path: i.path.join("."),
            code: i.code,
            message: i.message,
        }));
        return { ok: false, issues };
    }
    /** Throw on error (for middleware-friendly flow). */
    static assertValid(object, rules, opts) {
        const res = this.validate(object, rules, opts);
        if (!res.ok)
            throw new ValidationError(res.issues);
        return res.data;
    }
}
exports.GenericValidator = GenericValidator;
