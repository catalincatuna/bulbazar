export declare class StripeError extends Error {
    readonly code: string;
    constructor(message: string, code?: string);
}
