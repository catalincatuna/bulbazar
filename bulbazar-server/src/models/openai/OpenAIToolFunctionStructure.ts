import {OpenAIToolFunctionType} from "../calls/OpenAIToolFunctionType";

interface OpenAIToolFunctionStructure {
    name: OpenAIToolFunctionType;
    type: "function";
    description?: string;
    parameters: {
        type: string;
        properties: Record<string, { type: string; description?: string }>;
        required: string[];
    };
}
