import {BooleanWithDescription} from "../core/BooleanWithDescription";

export interface PropertyRules {
    checkin?: number;
    checkout?: number;
    smokingAllowed?: BooleanWithDescription;
    paymentOptions?: string;
    partiesAllowed?: BooleanWithDescription;
    petsAllowed?: BooleanWithDescription;
    quiteHours?: string;
}

export class PropertyRulesUtils {

    private static emptyField(): BooleanWithDescription {
        return { enabled: false, description: '' };
    }

    static emptyRules(): PropertyRules {
        return {
            checkin: 0,
            checkout: 0,
            smokingAllowed: this.emptyField(),
            paymentOptions: '',
            partiesAllowed: this.emptyField(),
            petsAllowed: this.emptyField(),
            quiteHours: ''
        };
    }
}
