"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyFacilitiesUtils = void 0;
class PropertyFacilitiesUtils {
    static emptyField() {
        return { enabled: false, description: '' };
    }
    static emptyFacilities() {
        return {
            parking: this.emptyField(),
            wifi: this.emptyField(),
            airConditioner: this.emptyField(),
            fan: this.emptyField(),
            smokingArea: this.emptyField(),
            heating: this.emptyField(),
            elevator: this.emptyField(),
            wheelchairAccessible: this.emptyField(),
            towelsProvided: this.emptyField(),
            safeBox: this.emptyField(),
            beds: [],
            refrigerator: this.emptyField(),
            oven: this.emptyField(),
            hob: this.emptyField(),
            microwave: this.emptyField(),
            coffeeMachine: this.emptyField(),
            washingMachine: this.emptyField(),
            dishWasher: this.emptyField(),
            clothesDrier: this.emptyField(),
            hairDryer: this.emptyField(),
            iron: this.emptyField(),
            shower: this.emptyField(),
            bath: this.emptyField(),
            privateBathroom: this.emptyField(),
            spa: this.emptyField(),
            pool: this.emptyField(),
            tv: this.emptyField(),
            tvStreamingService: this.emptyField(),
            barbeque: this.emptyField(),
            terrace: this.emptyField(),
            minibar: this.emptyField(),
        };
    }
}
exports.PropertyFacilitiesUtils = PropertyFacilitiesUtils;
