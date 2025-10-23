export type VoIPNumberStatus = 'free' | 'allocated';

export interface VoIPNumberEvent {
    type: 'allocated' | 'deallocated' | 'created';
    timestamp: number;
    data?: Record<string, any>;
}

export interface VoipNumber {
    phone: string;
    country: string;
    provider: string;
    status: VoIPNumberStatus;
    allocatedToPropertyId?: string;
    lastInteractionTimestamp?: number;
    eventLog: VoIPNumberEvent[];
}