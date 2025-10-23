export interface TwilioWebSocketStartParams {
    accountSid: string;
    streamSid: string;
    callSid: string; // unique across the entire call
    customParameters: {toNumber: string, fromNumber: string};
}