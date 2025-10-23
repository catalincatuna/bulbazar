import { TwimlQueryParams } from "../core/twilio/TwimlQueryParams";
export declare class TwimlTemplateService {
    private static wsTemplate;
    private static redirectTemplate;
    private static rejectTemplate;
    /**
     * Generate TwiML to accept the call and connect via WebSocket to AI
     */
    static acceptCall(params: TwimlQueryParams, host: string): string;
    /**
     * Generate TwiML to redirect the call (e.g. to the host)
     */
    static redirectCallToHost(phoneNumber: string): string;
    /**
     * Generate TwiML to reject the call
     */
    static rejectCall(): string;
}
