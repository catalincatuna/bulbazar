import { PropertyPromptData } from "../../core/prompt/PropertyPromptData";
export declare class OpenAIIPromptBuilder {
    private promptItems;
    constructor();
    withPropertyDetails(propertyData: PropertyPromptData): OpenAIIPromptBuilder;
    addPrompt(prompt: string): OpenAIIPromptBuilder;
    build(): string;
    private formatString;
    private createPromptFromInstructions;
    private createUnprocessedDataPrompt;
    private createProcessedDataPrompt;
}
