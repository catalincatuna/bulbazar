import { z } from "zod";
export type RulesFor<T extends Record<string, any>> = {
    [K in keyof T]?: z.ZodType<T[K], any, any>;
};
/** Loose: only enforce keys come from T; values can be ANY zod schema */
export type KeyRulesFor<T extends Record<string, any>> = Partial<Record<Extract<keyof T, string>, z.ZodTypeAny>>;
export type Issue = {
    path: string;
    code: string;
    message: string;
};
export type ValidationResult<T> = {
    ok: true;
    data: T;
} | {
    ok: false;
    issues: Issue[];
};
export declare class ValidationError extends Error {
    readonly issues: Issue[];
    readonly status = 400;
    constructor(issues: Issue[], message?: string);
}
type Options = {
    strict?: boolean;
    partial?: boolean;
};
export declare class GenericValidator {
    /** Build a Zod object from per-field rules. */
    private static buildSchema;
    /** Collect errors: never throws. */
    static validate<T extends Record<string, any>>(object: unknown, rules: RulesFor<T>, opts?: Options): ValidationResult<T>;
    /** Throw on error (for middleware-friendly flow). */
    static assertValid<T extends Record<string, any>>(object: unknown, rules: RulesFor<T>, opts?: Options): T;
}
export {};
