export interface TwilioWebSocketStartParams {
    accountSid: string;
    streamSid: string;
    callSid: string;
    customParameters: {
        toNumber: string;
        fromNumber: string;
    };
}
