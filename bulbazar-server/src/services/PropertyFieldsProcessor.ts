import { GENERAL_PROMPTS } from "@bulbazar/libs";
import { NumbersAdjuster } from "../core/NumbersAdjuster";
import { OpenAIClientService } from "./OpenAIClientService";
import { Utils } from "../core/Utils";
import {PropertyProcessedDataFields, PropertyProcessedFieldData} from "../models/PropertyProcessedData";

export type DataValidationResultType = "accepted" | "rejected" | "warning";

export interface DataValidationResult {
    status: DataValidationResultType;
    reason: string;
}

class PropertyFieldsProcessor {

    static readonly DEFAULT_LANGUAGE = 'english';


 public static transformNumbers(input: string): string {
    input = NumbersAdjuster.filterNumbersAndSeparators(input);
    return NumbersAdjuster.preprocessText(input);
 }

 public static async translateData(input: string, language: string): Promise<string> {

    return OpenAIClientService.generateResponse(GENERAL_PROMPTS.TRANSLATE_DATA_PROMPT.replace('{language}', language), [input], 'gpt-4o-mini');

 }

 public static async validateData(input: string, property: string): Promise<DataValidationResult> {

    let result = await OpenAIClientService.generateResponse(GENERAL_PROMPTS.VALIDATE_DATA_PROMPT.replace('{property}', property), [input], 'gpt-4o-mini');

    let data: DataValidationResult = JSON.parse(result);

    console.log('data for',property, 'is', data);

    return data;
 }


 public static async processSingleField(input: string, field: string): Promise<string> {

    let validationResult: DataValidationResult = await this.validateData(input, field);

    if(validationResult.status !== 'rejected') {
        return await this.translateData(input, this.DEFAULT_LANGUAGE);
    } else {
        throw new Error(validationResult.reason);
    }
 }

 public static async processAllFields(input: {fieldName: string, input: string}[], opts: { translate?: boolean, cleanup?: boolean} = { translate: true, cleanup: true }): Promise<Record<PropertyProcessedDataFields, PropertyProcessedFieldData>[]> {
    console.log(GENERAL_PROMPTS);

    let stringifiedInput = JSON.stringify(input);
    let translatePrompt = opts.translate ? GENERAL_PROMPTS.TRANSLATE_DATA_PROMPT : '';
    let cleanupPrompt = opts.cleanup ? GENERAL_PROMPTS.CLEANUP_DATA_PROMPT : '';

    let processPrompt = GENERAL_PROMPTS.PROCESS_FIELDS_PROMPT.replace('{translation}', translatePrompt).replace('{cleanup}', cleanupPrompt).replace('{input}', stringifiedInput);

    console.log("prompt is: ", processPrompt);
    const timestamp1 = Date.now();
    let openai_result = await OpenAIClientService.generateResponse(processPrompt, [], 'gpt-4.1-nano-2025-04-14');

    console.log("openai time dif is: ", (Date.now() - timestamp1)/1000 , ' s');

    console.log('openai result', openai_result);

    let cleaned_json = Utils.cleanJsonResponse(openai_result);
    let parsedResult: Record<PropertyProcessedDataFields, PropertyProcessedFieldData>[] = JSON.parse((cleaned_json));

    // Add metadata to each item in the array
    const result = parsedResult.map(item => {
        const processedItem = { ...item };
        
        // Add metadata to each subfield that is an object
        Object.keys(processedItem).forEach(key => {
            const typedKey = key as PropertyProcessedDataFields;
            if (processedItem[typedKey] && typeof processedItem[typedKey] === 'object' && !Array.isArray(processedItem[typedKey])) {
                processedItem[typedKey] = {
                    ...processedItem[typedKey],  // Keep existing properties
                    metadata: {             // Add metadata to each subfield
                        timestamp: Date.now(),
                        userAgent: 'openai-4o-mini'
                    }
                };
            }
        });
        
        return processedItem;
    });
    
    return result;
}


//  // parse through all fields and call primitive for them
//  public static async processAllFields(input: Partial<IProperty>): Promise<Partial<IProperty>> {
//     const result: Partial<IProperty> = { ...input };

//     const simpleStringFields = ['name', 'address', 'description'];
//     const simpleNumberFields = ['checkin', 'checkout'];

//     // Process simple fields
//     for (const field of simpleStringFields) {
//         if (input[field as keyof IProperty] && typeof input[field as keyof IProperty] === 'string') {
//             try {
//                 result[field as keyof IProperty] = await this.processSingleField(
//                     input[field as keyof IProperty] as string,
//                     field
//                 ) as any;
//             } catch (error) {
//                 console.error(`Error processing field ${field}:`, error);
//                 throw error;
//             }
//         } else if (input[field as keyof IProperty] && typeof input[field as keyof IProperty] === 'number') {
//             try {
//                 let inputValue = this.transformNumbers(input[field as keyof IProperty] as string);
//                 result[field as keyof IProperty] = await this.processSingleField(
//                     inputValue,
//                     field
//                 ) as any;
//             } catch (error) {
//                 console.error(`Error processing field ${field}:`, error);
//                 throw error;
//             }
//         }
//     }

//     // Process facilities (complex object)
//     if (input.facilities) {
//         result.facilities = await this.processFacilities(input.facilities);
//     }

//     // Process rules (complex object)
//     if (input.rules) {
//         result.rules = await this.processRules(input.rules);
//     }

//     return result;
//  }

//  // Process PropertyFacilities object
//  private static async processFacilities(facilities: any): Promise<any> {
//     const result: any = { ...facilities };

//     for (const meta of PropertyFacilitiesMetadata) {
//         const fieldName = meta.property;
//         const fieldType = meta.type;
//         const value = facilities[fieldName];

//         if (!value) continue;

//         if (fieldType === 'BooleanWithDescription') {
//             // Process BooleanWithDescription objects
//             const booleanValue = value as BooleanWithDescription;
//             if (booleanValue.description && booleanValue.description.trim()) {
//                 try {
//                     result[fieldName] = {
//                         enabled: booleanValue.enabled,
//                         description: await this.processSingleField(
//                             booleanValue.description,
//                             `facilities.${fieldName}.description`
//                         )
//                     };
//                 } catch (error) {
//                     console.error(`Error processing facilities.${fieldName}.description:`, error);
//                     throw error;
//                 }
//             }
//         } else if (fieldType === 'string[]') {
//             // Process string arrays
//             if (Array.isArray(value)) {
//                 result[fieldName] = [];
//                 for (let i = 0; i < value.length; i++) {
//                     if (value[i] && typeof value[i] === 'string') {
//                         try {
//                             result[fieldName].push(
//                                 await this.processSingleField(
//                                     value[i],
//                                     `facilities.${fieldName}[${i}]`
//                                 )
//                             );
//                         } catch (error) {
//                             console.error(`Error processing facilities.${fieldName}[${i}]:`, error);
//                             throw error;
//                         }
//                     }
//                 }
//             }
//         } else if (fieldType === 'string') {
//             // Process simple string fields
//             try {
//                 result[fieldName] = await this.processSingleField(
//                     value,
//                     `facilities.${fieldName}`
//                 );
//             } catch (error) {
//                 console.error(`Error processing facilities.${fieldName}:`, error);
//                 throw error;
//             }
//         }
//         // For 'number' and other primitive types, no processing needed
//     }

//     return result;
//  }

//  // Process PropertyRules object
//  private static async processRules(rules: any): Promise<any> {
//     const result: any = { ...rules };

//     for (const meta of PropertyRulesMetadata) {
//         const fieldName = meta.property;
//         const fieldType = meta.type;
//         const value = rules[fieldName];

//         if (!value) continue;

//         if (fieldType === 'BooleanWithDescription') {
//             // Process BooleanWithDescription objects
//             const booleanValue = value as BooleanWithDescription;
//             if (booleanValue.description && booleanValue.description.trim()) {
//                 try {
//                     result[fieldName] = {
//                         enabled: booleanValue.enabled,
//                         description: await this.processSingleField(
//                             booleanValue.description,
//                             `rules.${fieldName}.description`
//                         )
//                     };
//                 } catch (error) {
//                     console.error(`Error processing rules.${fieldName}.description:`, error);
//                     throw error;
//                 }
//             }
//         } else if (fieldType === 'string') {
//             // Process simple string fields
//             try {
//                 result[fieldName] = await this.processSingleField(
//                     value,
//                     `rules.${fieldName}`
//                 );
//             } catch (error) {
//                 console.error(`Error processing rules.${fieldName}:`, error);
//                 throw error;
//             }
//         }
//         // For 'number' and other primitive types, no processing needed
//     }

//     return result;
//  }


}

export default PropertyFieldsProcessor;    