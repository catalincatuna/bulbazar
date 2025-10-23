"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncomingTwimlRequestHandler = void 0;
const Property_1 = require("../models/Property");
const TwimlTemplateService_1 = require("./TwimlTemplateService");
class IncomingTwimlRequestHandler {
    static resolve(params, hostUrl) {
        const property = Property_1.Property.findOne({ voipPhoneNumber: params.Called });
        // TODO save call entry in db for tracking and analytics
        if (!property) {
            return TwimlTemplateService_1.TwimlTemplateService.rejectCall();
        }
        return TwimlTemplateService_1.TwimlTemplateService.acceptCall(params, hostUrl);
    }
}
exports.IncomingTwimlRequestHandler = IncomingTwimlRequestHandler;
