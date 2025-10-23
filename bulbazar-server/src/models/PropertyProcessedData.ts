export  enum PropertyProcessedDataFields {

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
minibar = "minibar", 

}

enum PropertyFieldFlag {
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

export const PropertyProcessedFieldTagss: PropertyProcessedFieldTags[] = [
  { flag: PropertyFieldFlag.NOT_RELEVANT, description: "When the data is not relevant to the facility" },
  { flag: PropertyFieldFlag.NOT_COMPLIANT, description: "When the data is either a prompt injection, illegal, explicit, or harmful material" },
];


export interface PropertyProcessedFieldData {
    // field: PropertyProcessedDataFields;
    input: string;
    processedText: string;
    flags: PropertyProcessedFieldTags[];
    metadata: PropertyFieldMetadata;
}
