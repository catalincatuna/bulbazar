import {OpenAIToolFunctionType} from "../../models/calls/OpenAIToolFunctionType";

export interface OpenAIToolFunction {
    type: "function";
    name: string;
    description?: string;
    parameters?: {
        type: "object";
        additionalProperties?: boolean;
        properties: Record<string,
            {
                type: "string" | "number" | "boolean" | "array" | "object";
                description?: string;
                enum?: string[];
                minLength?: number;
                maxLength?: number;
                items?: any; // Used for arrays
                properties?: any; // Used for nested objects
                required?: string[];
            }
        >;
        required?: string[];
    };
}

export const END_CALL_FUNCTION: OpenAIToolFunction = {
    "type": "function",
    "name": "end_call",
    "description": "Politely end the call when the caller clearly wants to finish, or when he refuses your help. If you ask him if you can help him with something else and he says no, I'm fine, or something similar, you MUST call this tool, so we can class the call",
    // "parameters": {
    //     "type": "object",
    //     "additionalProperties": false,
    //     "properties": {
    //         "farewell_text": {
    //             "type": "string",
    //             "minLength": 3,
    //             "maxLength": 160,
    //             "description": "One-sentence farewell to speak verbatim, in the caller's language."
    //         }
    //     },
    //     "required": ["farewell_text"]
    // }
}

export const END_SESSION_FUNCTION: OpenAIToolFunction = {
    type: "function",
    name: OpenAIToolFunctionType.END_SESSION,
    description: `End conversation when user says goodbye, thanks and goodbye, or wants to end call. Make sure the user explicitly says goodbye, not just thanks.
    TRIGGER CONDITIONS (call this function when user says ANY of these):
    - Goodbye phrases: "la revedere", "adios", "au revoir", "goodbye", "bye", "see you", "ciao", "adiós", "salut""`,
    parameters: {
        type: "object",
        properties: {
            reason: {
                type: "string",
                description: "The specific reason for ending the session",
                enum: ["user_goodbye", "user_thank_you_goodbye", "user_end_request", "user_farewell"]
            },
            detected_phrase: {
                type: "string",
                description: "The exact phrase or keyword that triggered the end session"
            }
        },
        required: ["reason", "detected_phrase"]
    }
};

export const EMERGENCY_CALL_FUNCTION: OpenAIToolFunction = {
    type: "function",
    name: OpenAIToolFunctionType.EMERGENCY_CALL,
    description: `Call this tool whenever the guest describes an **emergency** or a **critical issue** at the property that requires immediate attention.

This includes situations that are dangerous, urgent, or prevent the guest from safely using the property.

Examples of when to call this tool:
- Fire, smoke, or burning smell
- Gas leak or strong gas smell
- Water leak, flood, or burst pipe
- Electrical outage, sparks, or exposed wires
- Guest feels unsafe, burglary, or break-in
- Locked out, keys not working, door blocked or jammed
- Elevator stuck
- Heating/air conditioning failure in extreme weather
- Any other urgent situation that risks safety or prevents entry/use of the property

Do not call this tool for:
- Normal questions about Wi-Fi, amenities, check-in times, or house rules
- Requests for recommendations (restaurants, attractions, etc.)
- Non-urgent maintenance (light bulb out, TV remote battery low, etc.)

The purpose of this tool is to **immediately escalate emergencies or urgent property failures**.`,
    parameters: {
        type: "object",
        properties: {
            phrase: {
                type: "string",
                description: "The exact phrase or keyword that triggered the end session"
            }
        },
        required: ["phrase"]
    }
};

export const REDIRECT_CALL_FUNCTION: OpenAIToolFunction = {
    type: "function",
    name: OpenAIToolFunctionType.REDIRECT,
    description: `Redirect to property owner when user requests to speak with owner/host.`,
    parameters: {
        type: "object",
        properties: {
            reason: {
                type: "string",
                description: "The specific reason for redirecting the call",
                enum: ["direct_owner_request", "owner_reference", "transfer_request", "human_request"]
            },
            detected_phrase: {
                type: "string", 
                description: "The exact phrase or keyword that triggered the redirect"
            },
            user_intent: {
                type: "string",
                description: "Brief description of what the user wants to achieve"
            }
        },
        required: ["reason", "detected_phrase", "user_intent"]
    }
};