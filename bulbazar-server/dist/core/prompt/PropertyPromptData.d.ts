import { PropertyFacilities } from "../../models/PropertyFacilities";
import { PropertyRules } from "../../models/PropertyRules";
import { PropertyCustomInstruction } from "../../models/PropertyCustomInstruction";
export interface PropertyPromptData {
    name: string;
    address: string;
    description: string;
    facilities: PropertyFacilities;
    rules: PropertyRules;
    instructions: PropertyCustomInstruction[];
    unprocessedDataVersion: number;
    processedDataVersion: number;
    customData: Record<string, string>[];
}
