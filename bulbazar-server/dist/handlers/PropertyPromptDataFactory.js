"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyPromptDataFactory = void 0;
const Property_1 = require("../models/Property");
const NumbersAdjuster_1 = require("../core/NumbersAdjuster");
const CriticalError_1 = require("../errors/CriticalError");
class PropertyPromptDataFactory {
    async createPromptData(propertyId) {
        const property = await Property_1.Property.findById(propertyId);
        if (property == null) {
            throw new CriticalError_1.CriticalError(`Property not found: ${propertyId}`);
        }
        return this.createPromptDataFromProperty(property);
    }
    createPromptDataFromProperty(property) {
        let customData = property?.processedData?.map((item) => {
            const result = {};
            Object.keys(item).forEach((key) => {
                const value = item[key];
                if (value &&
                    typeof value === "object" &&
                    "processedText" in value &&
                    typeof value.processedText === "string") {
                    result[key] = value.processedText;
                }
            });
            return result;
        });
        const promptData = {
            name: property?.name ?? '',
            address: property?.address ?? '',
            description: property?.description ?? '',
            facilities: property?.facilities ?? {},
            rules: property?.rules ?? {},
            instructions: property?.instructions ?? [],
            customData: customData ?? [],
            processedDataVersion: property?.processedDataVersion ?? 0,
            unprocessedDataVersion: property?.unprocessedDataVersion ?? 0,
        };
        // this.transformNumericValues(promptData);
        return promptData;
    }
    transformNumericValues(promptData) {
        for (const key of Object.keys(promptData)) {
            for (const attribute of PropertyPromptDataFactory.UpdateAttributes) {
                const [field, value] = attribute.split('.');
                if (field === key) {
                    if (value) {
                        const fieldValue = promptData[field];
                        if (typeof fieldValue === 'object' && fieldValue !== null) {
                            // check if type of subfield is object
                            if (typeof fieldValue[value] === 'object' && fieldValue[value] !== null) {
                                const updatedValue = NumbersAdjuster_1.NumbersAdjuster.preprocessText(fieldValue[value].description);
                                promptData[field][value].description = updatedValue;
                            }
                            else {
                                const updatedValue = NumbersAdjuster_1.NumbersAdjuster.preprocessText(fieldValue[value].toString());
                                promptData[field][value] = updatedValue;
                            }
                        }
                    }
                    else {
                        const fieldValue = promptData[field];
                        if (typeof fieldValue === 'string') {
                            const updatedValue = NumbersAdjuster_1.NumbersAdjuster.preprocessText(fieldValue);
                            promptData[field] = updatedValue;
                        }
                    }
                }
            }
        }
    }
}
exports.PropertyPromptDataFactory = PropertyPromptDataFactory;
PropertyPromptDataFactory.UpdateAttributes = [
    'address',
    'facilities.parking',
    'facilities.wifi',
    'facilities.tv',
    'facilities.tvStreamingService',
    'rules.checkin',
    'rules.checkout',
    'rules.smokingAllowed',
];
