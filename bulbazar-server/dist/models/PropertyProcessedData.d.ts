export declare enum PropertyProcessedDataFields {
    checkin = "checkin",
    checkout = "checkout",
    smokingAllowed = "smokingAllowed",
    paymentOptions = "paymentOptions",
    partiesAllowed = "partiesAllowed",
    petsAllowed = "petsAllowed",
    quiteHours = "quiteHours",
    parking = "parking",
    wifi = "wifi",
    airConditioner = "airConditioner",
    fan = "fan",
    smokingArea = "smokingArea",
    heating = "heating",
    elevator = "elevator",
    wheelchairAccessible = "wheelchairAccessible",
    towelsProvided = "towelsProvided",
    safeBox = "safeBox",
    beds = "beds",
    refrigerator = "refrigerator",
    oven = "oven",
    hob = "hob",
    microwave = "microwave",
    coffeeMachine = "coffeeMachine",
    washingMachine = "washingMachine",
    dishWasher = "dishWasher",
    clothesDrier = "clothesDrier",
    hairDryer = "hairDryer",
    iron = "iron",
    shower = "shower",
    bath = "bath",
    privateBathroom = "privateBathroom",
    spa = "spa",
    pool = "pool",
    tv = "tv",
    tvStreamingService = "tvStreamingService",
    barbeque = "barbeque",
    terrace = "terrace",
    minibar = "minibar"
}
declare enum PropertyFieldFlag {
    NOT_RELEVANT = "NOT_RELEVANT",
    NOT_COMPLIANT = "NOT_COMPLIANT"
}
interface PropertyProcessedFieldTags {
    flag: PropertyFieldFlag;
    description: string;
}
interface PropertyFieldMetadata {
    timestamp: number;
    userAgent: string;
}
export declare const PropertyProcessedFieldTagss: PropertyProcessedFieldTags[];
export interface PropertyProcessedFieldData {
    input: string;
    processedText: string;
    flags: PropertyProcessedFieldTags[];
    metadata: PropertyFieldMetadata;
}
export {};
