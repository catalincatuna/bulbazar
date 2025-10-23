"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIClientService = void 0;
class OpenAIClientService {
    static async createRealtimeSession(request) {
        const response = await fetch(this.OPEN_AI_REALTIME_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${request.apiKey}`
            },
            body: JSON.stringify({
                model: request.model,
                voice: request.voice,
                input_audio_format: "pcm16",
                output_audio_format: "pcm16",
                instructions: request.instructions,
                // modalities: ["audio"],
                speed: request.speed,
                // input_audio_noise_reduction: {
                //     type: "near_field"  // ← Enable noise reduction
                // },
                turn_detection: {
                    type: "server_vad",
                    threshold: 0.65,
                    prefix_padding_ms: 400,
                    silence_duration_ms: 700,
                },
                // input_audio_transcription: null,
                input_audio_transcription: {
                    model: "gpt-4o-transcribe",
                    prompt: "Expect a conversation about a booking or airbnb accommodation. You talk with the guest",
                    // language: ConfigFile.OPENAI_DEFAULT_LANGUAGE
                },
                tools: request.tools,
                tool_choice: "auto",
                temperature: request.temperature
            }),
        });
        return response.json();
    }
    static async invalidateSession(sessionEndpoint, sessionToken) {
        const response = await fetch(`${sessionEndpoint}/${sessionToken}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
            }
        });
        if (!response.ok) {
            throw new Error(`Failed to invalidate session: ${response.statusText}`);
        }
        return true;
    }
    static async generateResponse(instructions, input, model, OPENAI_API_URL = this.OPENAI_API_COMPLETIONS_URL) {
        const response = await fetch(OPENAI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    {
                        role: "system",
                        content: instructions
                    },
                    ...input.map(item => ({
                        role: "user",
                        content: item
                    }))
                ]
            })
        });
        if (!response.ok) {
            throw new Error(`OpenAI API error: ${response.statusText}`);
        }
        const data = await response.json();
        return data.choices[0].message.content;
    }
    static getInputPriceMtokens(inputTokens, model) {
        const inputPriceMtokens = this.priceTable[model].inputPriceMtokens;
        // Multiply first to avoid precision loss with small numbers
        return (inputTokens * inputPriceMtokens) / 1000000;
    }
    static getOutputPriceMtokens(outputTokens, model) {
        const outputPriceMtokens = this.priceTable[model].outputPriceMtokens;
        // Multiply first to avoid precision loss with small numbers
        return (outputTokens * outputPriceMtokens) / 1000000;
    }
}
exports.OpenAIClientService = OpenAIClientService;
OpenAIClientService.OPEN_AI_REALTIME_URL = "https://api.openai.com/v1/realtime/sessions";
OpenAIClientService.OPENAI_API_COMPLETIONS_URL = 'https://api.openai.com/v1/chat/completions';
// ex 5 dollars price per million token
OpenAIClientService.priceTable = {
    "gpt-4o-realtime-preview": {
        inputPriceMtokens: 5,
        outputPriceMtokens: 15
    },
    "gpt-4o-realtime-preview-2024-12-17": {
        inputPriceMtokens: 5,
        outputPriceMtokens: 15
    },
    "gpt-4o-realtime-preview-2025-06-03": {
        inputPriceMtokens: 5,
        outputPriceMtokens: 15
    },
    "gpt-4o-mini-realtime-preview-2024-12-17": {
        inputPriceMtokens: 1,
        outputPriceMtokens: 2
    },
    "gpt-4o-transcribe": {
        inputPriceMtokens: 5,
        outputPriceMtokens: 15
    },
    "gpt-4.1-mini": {
        inputPriceMtokens: 5,
        outputPriceMtokens: 15
    },
    "gpt-4o": {
        inputPriceMtokens: 5,
        outputPriceMtokens: 15
    },
    "gpt-4o-mini": {
        inputPriceMtokens: 5,
        outputPriceMtokens: 15
    }
};
