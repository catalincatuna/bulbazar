export declare class NumbersAdjuster {
    static isNumber(word: string): boolean;
    static filterNumbersAndSeparators(input: string): string;
    static numberToSpeech(word: string): string;
    static timeToSpeech(word: string): string;
    static dateToSpeech(word: string): string;
    static alphanumericToSpeech(word: string): string;
    static preprocessText(text: string): string;
}
