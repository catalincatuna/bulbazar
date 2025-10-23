// validators.ts
import { z } from "zod";

export type RulesFor<T extends Record<string, any>> = {
    [K in keyof T]?: z.ZodType<T[K], any, any>;
};

/** Loose: only enforce keys come from T; values can be ANY zod schema */
export type KeyRulesFor<T extends Record<string, any>> = Partial<
    Record<Extract<keyof T, string>, z.ZodTypeAny>
>;

export type Issue = { path: string; code: string; message: string };
export type ValidationResult<T> =
    | { ok: true; data: T }
    | { ok: false; issues: Issue[] };

export class ValidationError extends Error {
    readonly issues: Issue[];
    readonly status = 400;
    constructor(issues: Issue[], message = "VALIDATION_ERROR") {
        super(message);
        this.name = "ValidationError";
        this.issues = issues;
    }
}

type Options = {
    strict?: boolean;   // reject unknown top-level keys (default false = passthrough)
    partial?: boolean;  // make all top-level fields optional (useful for PATCH)
};

export class GenericValidator {
    /** Build a Zod object from per-field rules. */
    private static buildSchema<T extends Record<string, any>>(
        rules: RulesFor<T>,
        opts: Options = {}
    ) {
        let schema = z.object(rules as Record<string, z.ZodTypeAny>);
        if (opts.partial) schema = schema.partial();
        schema = schema.strip();
        return schema;
    }

    /** Collect errors: never throws. */
    static validate<T extends Record<string, any>>(
        object: unknown,
        rules: RulesFor<T>,
        opts?: Options
    ): ValidationResult<T> {
        const result = this.buildSchema<T>(rules, opts).safeParse(object);
        if (result.success) return { ok: true, data: result.data as T };
        const issues: Issue[] = result.error.issues.map(i => ({
            path: i.path.join("."),
            code: i.code,
            message: i.message,
        }));
        return { ok: false, issues };
    }

    /** Throw on error (for middleware-friendly flow). */
    static assertValid<T extends Record<string, any>>(
        object: unknown,
        rules: RulesFor<T>,
        opts?: Options
    ): T {
        const res = this.validate<T>(object, rules, opts);
        if (!res.ok) throw new ValidationError((res as { ok: false; issues: Issue[] }).issues);
        return res.data;
    }
}
