export declare enum OpenAIMessageType {
    SESSION_CREATED = "session.created",
    SPEECH_STARTED = "input_audio_buffer.speech_started",
    SPEECH_STOPPED = "input_audio_buffer.stopped",
    AUDIO_BUFFER_APPEND = "input_audio_buffer.append",
    AUDIO_DELTA = "response.audio.delta",
    TRANSCRIPTION_DELTA = "conversation.item.input_audio_transcription.delta",
    TRANSCRIPTION_DONE = "response.audio_transcript.done",
    OUTPUT_ITEM_DONE = "response.output_item.done",
    OUTPUT_AUDIO_BUFFER_STARTED = "output_audio_buffer.started",
    OUTPUT_AUDIO_BUFFER_STOPPED = "output_audio_buffer.stopped",
    DONE = "response.done",
    RESPONSE_CREATE = "response.create",
    TRUNCATION = "conversation.item.truncate",
    AUDIO_TRANSCRIPTION_DONE = "conversation.item.input_audio_transcription.completed",
    CONVERSATION_ITEM_CREATE = "conversation.item.create",
    ERROR = "error"
}
