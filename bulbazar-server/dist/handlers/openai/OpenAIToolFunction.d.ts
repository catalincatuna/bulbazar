export interface OpenAIToolFunction {
    type: "function";
    name: string;
    description?: string;
    parameters?: {
        type: "object";
        additionalProperties?: boolean;
        properties: Record<string, {
            type: "string" | "number" | "boolean" | "array" | "object";
            description?: string;
            enum?: string[];
            minLength?: number;
            maxLength?: number;
            items?: any;
            properties?: any;
            required?: string[];
        }>;
        required?: string[];
    };
}
export declare const END_CALL_FUNCTION: OpenAIToolFunction;
export declare const END_SESSION_FUNCTION: OpenAIToolFunction;
export declare const EMERGENCY_CALL_FUNCTION: OpenAIToolFunction;
export declare const REDIRECT_CALL_FUNCTION: OpenAIToolFunction;
