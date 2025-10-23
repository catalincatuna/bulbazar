import { PropertyProcessedDataFields, PropertyProcessedFieldData } from "../models/PropertyProcessedData";
export type DataValidationResultType = "accepted" | "rejected" | "warning";
export interface DataValidationResult {
    status: DataValidationResultType;
    reason: string;
}
declare class PropertyFieldsProcessor {
    static readonly DEFAULT_LANGUAGE = "english";
    static transformNumbers(input: string): string;
    static translateData(input: string, language: string): Promise<string>;
    static validateData(input: string, property: string): Promise<DataValidationResult>;
    static processSingleField(input: string, field: string): Promise<string>;
    static processAllFields(input: {
        fieldName: string;
        input: string;
    }[], opts?: {
        translate?: boolean;
        cleanup?: boolean;
    }): Promise<Record<PropertyProcessedDataFields, PropertyProcessedFieldData>[]>;
}
export default PropertyFieldsProcessor;
