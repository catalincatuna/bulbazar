export interface OpenAIDeltaMessageResponse {
    type: string;
    event_id: string;
    response_id: string;
    item_id: string;
    delta: string;
}

export interface OpenAITranscriptionDoneEvent {
    type: string;
    event_id: string;
    response_id: string;
    item_id: string;
    transcript: string;
}

export interface OpenAIAudioTranscript {
    event_id: string;
    type: string;
    item_id: string;
    content_index: number;
    transcript: string;
}
