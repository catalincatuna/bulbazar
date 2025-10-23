"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyRulesUtils = void 0;
class PropertyRulesUtils {
    static emptyField() {
        return { enabled: false, description: '' };
    }
    static emptyRules() {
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
exports.PropertyRulesUtils = PropertyRulesUtils;
