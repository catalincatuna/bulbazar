import {BooleanWithDescription} from "@/model/boolean-with-description.ts";

export interface PropertyRules {
    checkin: string;
    checkout: string;
    smokingAllowed: BooleanWithDescription;
    paymentOptions: string;
    partiesAllowed: BooleanWithDescription;
    petsAllowed: BooleanWithDescription;
    quiteHours: string;
}

export class PropertyRulesUtils {
    public static emptyRules(): PropertyRules {
        return {
            checkin: '',
            checkout: '',
            paymentOptions: '',
            quiteHours: '',
            smokingAllowed: {enabled: false, description: ''},
            partiesAllowed: {enabled: false, description: ''},
            petsAllowed: {enabled: false, description: ''},
        }
    }
}