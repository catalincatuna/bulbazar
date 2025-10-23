import { BooleanWithDescription } from "../core/BooleanWithDescription";
export interface PropertyRules {
    checkin?: number;
    checkout?: number;
    smokingAllowed?: BooleanWithDescription;
    paymentOptions?: string;
    partiesAllowed?: BooleanWithDescription;
    petsAllowed?: BooleanWithDescription;
    quiteHours?: string;
}
export declare class PropertyRulesUtils {
    private static emptyField;
    static emptyRules(): PropertyRules;
}
