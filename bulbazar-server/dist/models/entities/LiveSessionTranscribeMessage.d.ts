export interface LiveSessionTranscribeMessage {
    owner: 'user' | 'assistant';
    content: string;
    timestamp: number;
}
