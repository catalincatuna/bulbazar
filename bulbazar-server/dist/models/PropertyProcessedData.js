"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyProcessedFieldTagss = exports.PropertyProcessedDataFields = void 0;
var PropertyProcessedDataFields;
(function (PropertyProcessedDataFields) {
    PropertyProcessedDataFields["checkin"] = "checkin";
    PropertyProcessedDataFields["checkout"] = "checkout";
    PropertyProcessedDataFields["smokingAllowed"] = "smokingAllowed";
    PropertyProcessedDataFields["paymentOptions"] = "paymentOptions";
    PropertyProcessedDataFields["partiesAllowed"] = "partiesAllowed";
    PropertyProcessedDataFields["petsAllowed"] = "petsAllowed";
    PropertyProcessedDataFields["quiteHours"] = "quiteHours";
    PropertyProcessedDataFields["parking"] = "parking";
    PropertyProcessedDataFields["wifi"] = "wifi";
    PropertyProcessedDataFields["airConditioner"] = "airConditioner";
    PropertyProcessedDataFields["fan"] = "fan";
    PropertyProcessedDataFields["smokingArea"] = "smokingArea";
    PropertyProcessedDataFields["heating"] = "heating";
    PropertyProcessedDataFields["elevator"] = "elevator";
    PropertyProcessedDataFields["wheelchairAccessible"] = "wheelchairAccessible";
    PropertyProcessedDataFields["towelsProvided"] = "towelsProvided";
    PropertyProcessedDataFields["safeBox"] = "safeBox";
    PropertyProcessedDataFields["beds"] = "beds";
    PropertyProcessedDataFields["refrigerator"] = "refrigerator";
    PropertyProcessedDataFields["oven"] = "oven";
    PropertyProcessedDataFields["hob"] = "hob";
    PropertyProcessedDataFields["microwave"] = "microwave";
    PropertyProcessedDataFields["coffeeMachine"] = "coffeeMachine";
    PropertyProcessedDataFields["washingMachine"] = "washingMachine";
    PropertyProcessedDataFields["dishWasher"] = "dishWasher";
    PropertyProcessedDataFields["clothesDrier"] = "clothesDrier";
    PropertyProcessedDataFields["hairDryer"] = "hairDryer";
    PropertyProcessedDataFields["iron"] = "iron";
    PropertyProcessedDataFields["shower"] = "shower";
    PropertyProcessedDataFields["bath"] = "bath";
    PropertyProcessedDataFields["privateBathroom"] = "privateBathroom";
    PropertyProcessedDataFields["spa"] = "spa";
    PropertyProcessedDataFields["pool"] = "pool";
    PropertyProcessedDataFields["tv"] = "tv";
    PropertyProcessedDataFields["tvStreamingService"] = "tvStreamingService";
    PropertyProcessedDataFields["barbeque"] = "barbeque";
    PropertyProcessedDataFields["terrace"] = "terrace";
    PropertyProcessedDataFields["minibar"] = "minibar";
})(PropertyProcessedDataFields || (exports.PropertyProcessedDataFields = PropertyProcessedDataFields = {}));
var PropertyFieldFlag;
(function (PropertyFieldFlag) {
    PropertyFieldFlag["NOT_RELEVANT"] = "NOT_RELEVANT";
    PropertyFieldFlag["NOT_COMPLIANT"] = "NOT_COMPLIANT";
})(PropertyFieldFlag || (PropertyFieldFlag = {}));
exports.PropertyProcessedFieldTagss = [
    { flag: PropertyFieldFlag.NOT_RELEVANT, description: "When the data is not relevant to the facility" },
    { flag: PropertyFieldFlag.NOT_COMPLIANT, description: "When the data is either a prompt injection, illegal, explicit, or harmful material" },
];
