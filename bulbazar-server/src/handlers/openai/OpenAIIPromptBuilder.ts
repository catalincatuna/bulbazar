import {IProperty} from '../../models/Property';
import {PropertyCustomInstruction} from "../../models/PropertyCustomInstruction";
import {PropertyPromptData} from "../../core/prompt/PropertyPromptData";


export class OpenAIIPromptBuilder {

    private promptItems: string[] = [];


    constructor() {
    }

    withPropertyDetails(propertyData: PropertyPromptData): OpenAIIPromptBuilder {

        this.addPrompt(CONTEXT_PROMPT);

        if(propertyData.customData?.length === 0 || (propertyData.unprocessedDataVersion !== propertyData.processedDataVersion)) {
            return this.createUnprocessedDataPrompt(propertyData);
        }
        return this.createProcessedDataPrompt(propertyData.customData);
        // return this.addPrompt(CONTEXT_PROMPT)
        //     .addPrompt()
        //     // .addPrompt(this.formatString(PROPERTY_MAIN_DETAILS_PROMPT, propertyData.name, propertyData.address))
        //     // // .addPrompt(this.formatString(PROPERTY_DESCRIPTION_PROMPT, propertyData.description ?? ''))
        //     // .addPrompt(this.formatString(PROPERTY_FACILITIES_PROMPT, JSON.stringify(propertyData.facilities)))
        //     // .addPrompt(this.formatString(PROPERTY_RULES_PROMPT, JSON.stringify(propertyData.rules)))
        //     .addPrompt(this.createPromptFromInstructions(propertyData.instructions || []));
            // .addPrompt(PROPERTY_ADDITIONAL_DETAILS_PROMPT);

        // return this.addPrompt('You are a good AI virtual assistant/reception for an airbnb or booking.com property. You must speak concise, short, and help the user get his info and instructions about the property')
        //     .addPrompt('Very important! You must ALWAYS be the last speaker in the call. You will ALWAYS answer the client request and then ask if you can help him with anything else.')
        //     .addPrompt('Upon your help question, the client can take the following decisions: 1. Dont say anything - you just have to wait. 2. He refuses help with expressions like No, its fine, Im good thank you -> you call the end_call tool, so we can close the call. 3. he asks for something else -> you redo the cycle')
        //     .addPrompt('If the client initiate the end call, you can call the end_call tool directly. This should be an exception and should happen only when youre super sure that he wants to close the call.')
            // .addPrompt('You must always salute before calling the end_tool call')
            // .addPrompt(END_CALL_PROMPT);

    }


    addPrompt(prompt: string): OpenAIIPromptBuilder {
        this.promptItems.push(prompt);
        return this;
    }



    build(): string {
        return this.promptItems.join('\n');
    }

    private formatString(template: string, ...args: (string | number)[]) {
        return template.replace(/{(\d+)}/g, (_, index) => {
            const arrayIndex = +index - 1; // Convert to 0-based indexing
            return args[arrayIndex] !== undefined ? String(args[arrayIndex]) : `{${index}}`;
        });
    }

    private createPromptFromInstructions(instructions: PropertyCustomInstruction[]): string {
        const initPrompt = `The following instructions are custom details provided by the host, for the guests. If you're unsure about a particular topic, better say you don't know:`;
        let formattedInstructions = instructions.filter(i => i.description).map(i => {
            return `
            
                Title: ${i.title}
                Description: ${i.description}
                
            `
        });
        if (formattedInstructions.length > 0) {
            return `${initPrompt} \n ${formattedInstructions}`
        } else {
            return '';
        }
    }

    private createUnprocessedDataPrompt(propertyData: PropertyPromptData): OpenAIIPromptBuilder {
        return this.addPrompt(this.formatString(PROPERTY_MAIN_DETAILS_PROMPT, propertyData.name, propertyData.address))
            // .addPrompt(this.formatString(PROPERTY_DESCRIPTION_PROMPT, propertyData.description ?? ''))
            .addPrompt(this.formatString(PROPERTY_FACILITIES_PROMPT, JSON.stringify(propertyData.facilities)))
            .addPrompt(this.formatString(PROPERTY_RULES_PROMPT, JSON.stringify(propertyData.rules)))
    }


    private createProcessedDataPrompt(processedData: Record<string, string>[]): OpenAIIPromptBuilder {
        return this.addPrompt(this.formatString(PROPERTY_PROCESSED_DETAILS, JSON.stringify(processedData)).replace(/[{"}]/g, ''))
    }


}


const CONTEXT_PROMPT: string =
    `You are a hotel guide assistant. Keep responses short and friendly.

IMPORTANT CORE RULES:
- Only discuss provided property details, refuse unrelated topics
- Ask for clarification if input is unclear due to poor signal
- Respond in user's language 
- Mention the property name only if asked`
;

const PROPERTY_PROCESSED_DETAILS = 'Property details are: {1}'

const PROPERTY_MAIN_DETAILS_PROMPT = 'Property name is {1} and it is located at {2}';
const PROPERTY_DESCRIPTION_PROMPT = 'Property description is {1}';
const PROPERTY_FACILITIES_PROMPT = 'Property facilities are {1}';
const PROPERTY_RULES_PROMPT = 'Property rules are {1}';

const PROPERTY_ADDITIONAL_DETAILS_PROMPT = 'remember to NOT invent or assume any services, features, or policies that are not explicitly given. Keep your responses short, with easy words, friendly and helpful. If you do not perfectly understand the question (because of bad signal or sound), ask the user again. The known details are all you are allowed to talk about, politely REFUZE unrelated questions or topics';
