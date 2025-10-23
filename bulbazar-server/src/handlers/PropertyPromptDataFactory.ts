import { IProperty, Property } from "../models/Property";
import { PropertyAttributes } from "../core/PropertyTyes";
import { NumbersAdjuster } from "../core/NumbersAdjuster";
import {PropertyPromptData} from "../core/prompt/PropertyPromptData";
import { PropertyFacilities } from "../models/PropertyFacilities";
import { PropertyRules } from "../models/PropertyRules";
import {CriticalError} from "../errors/CriticalError";
import { PropertyProcessedFieldData, PropertyProcessedDataFields } from '../models/PropertyProcessedData';


export class PropertyPromptDataFactory {

    private static readonly UpdateAttributes: String[] = [
        'address',
        'facilities.parking',
        'facilities.wifi',
        'facilities.tv',
        'facilities.tvStreamingService',
        'rules.checkin',
        'rules.checkout',
        'rules.smokingAllowed',
    ]

    async createPromptData(propertyId: string): Promise<PropertyPromptData> {
        const property = await Property.findById(propertyId);
        if (property == null) {
            throw new CriticalError(`Property not found: ${propertyId}`)
        }
        return this.createPromptDataFromProperty(property);
    }

    createPromptDataFromProperty(property: IProperty): PropertyPromptData {

        let customData = property?.processedData?.map(
            (item) => {
                const result: Record<PropertyProcessedDataFields, string> = {} as Record<PropertyProcessedDataFields, string>;
                (Object.keys(item) as PropertyProcessedDataFields[]).forEach((key) => {
                    const value = item[key as keyof typeof item];
                    if (
                        value &&
                        typeof value === "object" &&
                        "processedText" in value &&
                        typeof (value as { processedText?: unknown }).processedText === "string"
                    ) {
                        result[key] = (value as { processedText: string }).processedText;
                    }
                });
                return result;
            }
        )

        const promptData: PropertyPromptData = {
            name: property?.name ?? '',
            address: property?.address ?? '',
            description: property?.description ?? '',
            facilities: property?.facilities ?? {} as PropertyFacilities,
            rules: property?.rules ?? {} as PropertyRules,
            instructions: property?.instructions ?? [],
            customData: customData ?? [],
            processedDataVersion: property?.processedDataVersion ?? 0,
            unprocessedDataVersion: property?.unprocessedDataVersion ?? 0,
        };
        // this.transformNumericValues(promptData);
        return promptData;
    }

    private transformNumericValues(promptData: PropertyPromptData) {
        for (const key of Object.keys(promptData)) {
            for (const attribute of PropertyPromptDataFactory.UpdateAttributes) {
                const [field, value] = attribute.split('.');
                if(field === key) {
                    if(value) {
                        const fieldValue = promptData[field as keyof PropertyAttributes];
                        if (typeof fieldValue === 'object' && fieldValue !== null) {
                            // check if type of subfield is object
                            if (typeof (fieldValue as any)[value] === 'object' && (fieldValue as any)[value] !== null) {
                                const updatedValue =  NumbersAdjuster.preprocessText((fieldValue as any)[value].description);
                                (promptData[field as keyof PropertyAttributes] as any)[value].description = updatedValue;
                            } else {
                                const updatedValue = NumbersAdjuster.preprocessText((fieldValue as any)[value].toString());
                                (promptData[field as keyof PropertyAttributes] as any)[value] = updatedValue as any;
                            }
                        }
                    } else {
                        const fieldValue = promptData[field as keyof PropertyAttributes];
                        if (typeof fieldValue === 'string') {
                            const updatedValue = NumbersAdjuster.preprocessText(fieldValue);
                            (promptData as any)[field as keyof PropertyPromptData] = updatedValue;
                        }
                    }
                }
            }
        }
    }


}