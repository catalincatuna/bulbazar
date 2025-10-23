export interface SessionCreated {
    type: 'session.created';
    event_id: string;
    session: {
        id: string;
        object: string;
        model: string;
        modalities: string[];
        instructions: string;
        voice: string;
        output_audio_format: string;
        tools: any[];
        tool_choice: string;
        temperature: number;
        max_response_output_tokens: string;
        speed: number;
        tracing: any; // null
        truncation: string; // auto
        turn_detection: {
            type: string;
            threshold: number;
            prefix_padding_ms: number;
            silence_duration_ms: number;
            idle_timeout_ms: number; // null
            create_response: boolean;
            interrupt_response: boolean;
        },
        prompt: any; // null
        expires_at: number;
        input_audio_noise_reduction: any; // null
        input_audio_format: string; // pcm16
        input_audio_transcription: {
            model: string;
            language: any; // null;
            prompt: string;
        },
        client_secret: string; // null
        include: any; // null
    }
}

export interface InputAudioBuffer_SpeechStarted {
    type: 'input_audio_buffer.speech_started';
    audio_start_ms: number;
    event_id: string;
    item_id: string;
}
export interface InputAudioBuffer_SpeechStopped {
    type: 'input_audio_buffer.speech_started';
    audio_start_ms: number;
    event_id: string;
    item_id: string;
}

export interface OutputAudioBuffer_Started {
    type: 'output_audio_buffer.started';
    event_id: string;
    response_id: string;
}

export interface OutputAudioBuffer_Stopped {
    type: 'output_audio_buffer.stopped';
    event_id: string;
    response_id: string;
}

export interface Response_AudioTranscript_Done {
    type: 'response.audio_transcript.done';
    "event_id": string,
    "response_id": string,
    "item_id": string,
    "output_index": number,
    "content_index": number,
    "transcript": string
}

export interface Response_AudioTranscript_Delta {
    "type": "response.audio_transcript.delta",
    "event_id": string,
    "response_id": string,
    "item_id": string,
    "output_index": number,
    "content_index": number,
    "delta": string,
    "obfuscation": string
}

export interface Conversation_Item_InputAudioTranscription_Completed {
    "type": "conversation.item.input_audio_transcription.completed",
    "event_id": string,
    "item_id": string,
    "content_index": number,
    "transcript": string,
    "usage": {
        "type": string,
        "total_tokens": number,
        "input_tokens": number,
        "input_token_details": {
            "text_tokens": number,
            "audio_tokens": number
        },
        "output_tokens": number
    }
}



export interface Response_Done {
    type: 'response.done';
    "event_id": string,
    "response": {
        "object": string,
        "id": string,
        "status": string,
        "status_details": null,
        "output": {
                "id": string,
                "object": "realtime.item",
                "type": string,
                "status": string,
                "role": string,
                "content": [
                    {
                        "type": string,
                        "transcript": string
                    }
                ]
            }[]
        ,
        "conversation_id": string,
        "modalities": string[],
        "voice": string,
        "output_audio_format": string,
        "temperature": number,
        "max_output_tokens": string,
        "usage": {
            "total_tokens": number,
            "input_tokens": number,
            "output_tokens": number,
            "input_token_details": {
                "text_tokens": number,
                "audio_tokens": number,
                "image_tokens": number,
                "cached_tokens": number,
                "cached_tokens_details": {
                    "text_tokens": number,
                    "audio_tokens": number,
                    "image_tokens": number
                }
            },
            "output_token_details": {
                "text_tokens": number,
                "audio_tokens": number
            }
        },
        "metadata": any
    }
}