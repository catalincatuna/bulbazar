"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const libs_1 = require("@bulbazar/libs");
const NumbersAdjuster_1 = require("../core/NumbersAdjuster");
const OpenAIClientService_1 = require("./OpenAIClientService");
const Utils_1 = require("../core/Utils");
class PropertyFieldsProcessor {
    static transformNumbers(input) {
        input = NumbersAdjuster_1.NumbersAdjuster.filterNumbersAndSeparators(input);
        return NumbersAdjuster_1.NumbersAdjuster.preprocessText(input);
    }
    static async translateData(input, language) {
        return OpenAIClientService_1.OpenAIClientService.generateResponse(libs_1.GENERAL_PROMPTS.TRANSLATE_DATA_PROMPT.replace('{language}', language), [input], 'gpt-4o-mini');
    }
    static async validateData(input, property) {
        let result = await OpenAIClientService_1.OpenAIClientService.generateResponse(libs_1.GENERAL_PROMPTS.VALIDATE_DATA_PROMPT.replace('{property}', property), [input], 'gpt-4o-mini');
        let data = JSON.parse(result);
        console.log('data for', property, 'is', data);
        return data;
    }
    static async processSingleField(input, field) {
        let validationResult = await this.validateData(input, field);
        if (validationResult.status !== 'rejected') {
            return await this.translateData(input, this.DEFAULT_LANGUAGE);
        }
        else {
            throw new Error(validationResult.reason);
        }
    }
    static async processAllFields(input, opts = { translate: true, cleanup: true }) {
        console.log(libs_1.GENERAL_PROMPTS);
        let stringifiedInput = JSON.stringify(input);
        let translatePrompt = opts.translate ? libs_1.GENERAL_PROMPTS.TRANSLATE_DATA_PROMPT : '';
        let cleanupPrompt = opts.cleanup ? libs_1.GENERAL_PROMPTS.CLEANUP_DATA_PROMPT : '';
        let processPrompt = libs_1.GENERAL_PROMPTS.PROCESS_FIELDS_PROMPT.replace('{translation}', translatePrompt).replace('{cleanup}', cleanupPrompt).replace('{input}', stringifiedInput);
        console.log("prompt is: ", processPrompt);
        const timestamp1 = Date.now();
        let openai_result = await OpenAIClientService_1.OpenAIClientService.generateResponse(processPrompt, [], 'gpt-4.1-nano-2025-04-14');
        console.log("openai time dif is: ", (Date.now() - timestamp1) / 1000, ' s');
        console.log('openai result', openai_result);
        let cleaned_json = Utils_1.Utils.cleanJsonResponse(openai_result);
        let parsedResult = JSON.parse((cleaned_json));
        // Add metadata to each item in the array
        const result = parsedResult.map(item => {
            const processedItem = { ...item };
            // Add metadata to each subfield that is an object
            Object.keys(processedItem).forEach(key => {
                const typedKey = key;
                if (processedItem[typedKey] && typeof processedItem[typedKey] === 'object' && !Array.isArray(processedItem[typedKey])) {
                    processedItem[typedKey] = {
                        ...processedItem[typedKey], // Keep existing properties
                        metadata: {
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
}
PropertyFieldsProcessor.DEFAULT_LANGUAGE = 'english';
exports.default = PropertyFieldsProcessor;
