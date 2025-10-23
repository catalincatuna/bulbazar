export interface CreateOpenAISessionRequest {
    apiKey: string;
    model: string;
    speed: number;
    voice: string;
    instructions: string;
    input_audio_transcription_model: string;
    tools: string[];
    temperature: number;
}
export declare class OpenAIClientService {
    private static OPEN_AI_REALTIME_URL;
    private static OPENAI_API_COMPLETIONS_URL;
    private static priceTable;
    static createRealtimeSession(request: CreateOpenAISessionRequest): Promise<any>;
    static invalidateSession(sessionEndpoint: string, sessionToken: string): Promise<boolean>;
    static generateResponse(instructions: string, input: string[], model: string, OPENAI_API_URL?: string): Promise<string>;
    static getInputPriceMtokens(inputTokens: number, model: string): number;
    static getOutputPriceMtokens(outputTokens: number, model: string): number;
}
