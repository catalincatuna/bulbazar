export declare class CriticalError extends Error {
    readonly code: string;
    constructor(message: string, code?: string);
}
