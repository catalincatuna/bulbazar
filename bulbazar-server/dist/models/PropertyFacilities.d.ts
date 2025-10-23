import { BooleanWithDescription } from "../core/BooleanWithDescription";
export interface PropertyFacilities {
    parking: BooleanWithDescription;
    wifi: BooleanWithDescription;
    airConditioner: BooleanWithDescription;
    fan: BooleanWithDescription;
    smokingArea: BooleanWithDescription;
    heating: BooleanWithDescription;
    elevator: BooleanWithDescription;
    wheelchairAccessible: BooleanWithDescription;
    towelsProvided: BooleanWithDescription;
    safeBox: BooleanWithDescription;
    beds: string[];
    refrigerator: BooleanWithDescription;
    oven: BooleanWithDescription;
    hob: BooleanWithDescription;
    microwave: BooleanWithDescription;
    coffeeMachine: BooleanWithDescription;
    washingMachine: BooleanWithDescription;
    dishWasher: BooleanWithDescription;
    clothesDrier: BooleanWithDescription;
    hairDryer: BooleanWithDescription;
    iron: BooleanWithDescription;
    shower: BooleanWithDescription;
    bath: BooleanWithDescription;
    privateBathroom: BooleanWithDescription;
    spa: BooleanWithDescription;
    pool: BooleanWithDescription;
    tv: BooleanWithDescription;
    tvStreamingService: BooleanWithDescription;
    barbeque: BooleanWithDescription;
    terrace: BooleanWithDescription;
    minibar: BooleanWithDescription;
}
export declare class PropertyFacilitiesUtils {
    private static emptyField;
    static emptyFacilities(): PropertyFacilities;
}
