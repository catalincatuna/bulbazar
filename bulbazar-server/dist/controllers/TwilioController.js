"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwilioController = void 0;
const IncomingTwimlRequestHandler_1 = require("../services/IncomingTwimlRequestHandler");
class TwilioController {
    // sends twiml file back to twilio
    static async twimlWs(req, res) {
        try {
            const hostUrl = req.headers.host;
            const callParams = req.query;
            const responseTwiml = IncomingTwimlRequestHandler_1.IncomingTwimlRequestHandler.resolve(callParams, hostUrl);
            res.type("text/xml").send(responseTwiml);
        }
        catch (error) {
            console.error("Error in TwiML endpoint:", {
                error: error.message,
                stack: error.stack,
            });
            res.status(500).send("Error generating TwiML");
        }
    }
}
exports.TwilioController = TwilioController;
