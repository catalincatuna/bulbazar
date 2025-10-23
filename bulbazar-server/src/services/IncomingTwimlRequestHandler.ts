import {TwimlQueryParams} from "../core/twilio/TwimlQueryParams";
import {Property} from "../models/Property";
import {TwimlTemplateService} from "./TwimlTemplateService";


export class IncomingTwimlRequestHandler {

    static resolve(params: TwimlQueryParams, hostUrl: string): string {
        const property = Property.findOne({voipPhoneNumber: params.Called});
        // TODO save call entry in db for tracking and analytics
        if (!property) {
            return TwimlTemplateService.rejectCall();
        }

        return TwimlTemplateService.acceptCall(params, hostUrl);
    }

}