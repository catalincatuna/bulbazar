export interface OpenAIResponseDoneEvent {
    usage: OpenAIResponseDoneEventUsage;
}

export interface OpenAIResponseDoneEventUsage {
    input_tokens: number;
    output_tokens: number;
}