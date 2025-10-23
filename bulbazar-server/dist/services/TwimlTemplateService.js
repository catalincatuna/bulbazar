"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwimlTemplateService = void 0;
const path_1 = require("path");
const fs_1 = require("fs");
class TwimlTemplateService {
    /**
     * Generate TwiML to accept the call and connect via WebSocket to AI
     */
    static acceptCall(params, host) {
        return this.wsTemplate
            .replace('{{WS_URL}}', `wss://${host}/api/public/twilio/call`)
            .replace('{{RDR}}', `https://${host}/api/twilio/redirect`)
            .replace('{{TO_NUMBER}}', params?.Called || '')
            .replace('{{FROM_NUMBER}}', params?.From || '');
    }
    /**
     * Generate TwiML to redirect the call (e.g. to the host)
     */
    static redirectCallToHost(phoneNumber) {
        return this.redirectTemplate.replace('{{TO_NUMBER}}', phoneNumber);
    }
    /**
     * Generate TwiML to reject the call
     */
    static rejectCall() {
        return this.rejectTemplate;
    }
}
exports.TwimlTemplateService = TwimlTemplateService;
TwimlTemplateService.wsTemplate = (0, fs_1.readFileSync)((0, path_1.join)(__dirname, '../../templates/twilio/twiml_ws.xml'), 'utf-8');
TwimlTemplateService.redirectTemplate = (0, fs_1.readFileSync)((0, path_1.join)(__dirname, '../../templates/twilio/twiml_redirect.xml'), 'utf-8');
TwimlTemplateService.rejectTemplate = `<Response><Reject reason="rejected by logic"/></Response>`;
