import {join} from "path";
import {readFileSync} from "fs";
import {TwimlQueryParams} from "../core/twilio/TwimlQueryParams";

export class TwimlTemplateService {
    private static wsTemplate = readFileSync(join(__dirname, '../../templates/twilio/twiml_ws.xml'), 'utf-8');
    private static redirectTemplate = readFileSync(join(__dirname, '../../templates/twilio/twiml_redirect.xml'), 'utf-8');
    private static rejectTemplate = `<Response><Reject reason="rejected by logic"/></Response>`;

    /**
     * Generate TwiML to accept the call and connect via WebSocket to AI
     */
    public static acceptCall(params: TwimlQueryParams, host: string): string {
        return this.wsTemplate
            .replace('{{WS_URL}}', `wss://${host}/api/public/twilio/call`)
            .replace('{{RDR}}', `https://${host}/api/twilio/redirect`)
            .replace('{{TO_NUMBER}}', params?.Called || '')
            .replace('{{FROM_NUMBER}}', params?.From || '');
    }

    /**
     * Generate TwiML to redirect the call (e.g. to the host)
     */
    public static redirectCallToHost(phoneNumber: string): string {
        return this.redirectTemplate.replace('{{TO_NUMBER}}', phoneNumber);
    }

    /**
     * Generate TwiML to reject the call
     */
    public static rejectCall(): string {
        return this.rejectTemplate;
    }
}