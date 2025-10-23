import { IProperty } from "../models/Property";
import { PropertyPromptData } from "../core/prompt/PropertyPromptData";
export declare class PropertyPromptDataFactory {
    private static readonly UpdateAttributes;
    createPromptData(propertyId: string): Promise<PropertyPromptData>;
    createPromptDataFromProperty(property: IProperty): PropertyPromptData;
    private transformNumericValues;
}
