"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NumbersAdjuster = void 0;
const number_to_words_1 = require("number-to-words");
class NumbersAdjuster {
    static isNumber(word) {
        return !isNaN(Number(word));
    }
    static filterNumbersAndSeparators(input) {
        return input.replace(/[^0-9.\-:]/g, '');
    }
    static numberToSpeech(word) {
        return word.split('').map(char => {
            if (/^\d$/.test(char)) {
                return (0, number_to_words_1.toWords)(Number(char));
            }
        }).join(' ');
    }
    static timeToSpeech(word) {
        const [hoursStr, minutesStr] = word.split(":");
        const hours = Number(hoursStr);
        const minutes = Number(minutesStr);
        if (hours === 0 && minutes === 0)
            return "midnight";
        if (hours === 12 && minutes === 0)
            return "noon";
        const hoursWords = (0, number_to_words_1.toWords)(hours);
        if (minutes === 0) {
            return `${hoursWords} o'clock`;
        }
        else if (minutes < 10) {
            return `${hoursWords} oh ${(0, number_to_words_1.toWords)(minutes)}`;
        }
        else {
            return `${hoursWords} ${(0, number_to_words_1.toWords)(minutes)}`;
        }
    }
    static dateToSpeech(word) {
        // Handles formats like 12/03/2025, 12-03, 12-03-25, etc.
        const parts = word.split(/[./-]/).map(Number);
        if (parts.length === 2) {
            const [day, month] = parts;
            return `${(0, number_to_words_1.toWords)(day)} slash ${(0, number_to_words_1.toWords)(month)}`;
        }
        else if (parts.length === 3) {
            const [day, month, year] = parts;
            return `${(0, number_to_words_1.toWords)(day)} slash ${(0, number_to_words_1.toWords)(month)} slash ${(0, number_to_words_1.toWords)(year)}`;
        }
        return word; // fallback
    }
    static alphanumericToSpeech(word) {
        return word.split('').map(char => {
            if (/^\d$/.test(char)) {
                // It's a digit - convert to words
                return (0, number_to_words_1.toWords)(Number(char));
            }
            else {
                // It's a letter - keep as is or spell it out
                return char.toUpperCase();
            }
        }).join(' ');
    }
    static preprocessText(text) {
        return text.split(/[\s"'-]+/).map(word => {
            if (/^\d+:\d+$/.test(word)) {
                // console.log('timeToSpeech', word);
                return NumbersAdjuster.timeToSpeech(word);
            }
            else if (/^\d{1,2}[./-]\d{1,2}([./-]\d{2,4})?$/.test(word)) {
                // console.log('dateToSpeech', word);
                return NumbersAdjuster.dateToSpeech(word);
            }
            else if (NumbersAdjuster.isNumber(word)) {
                // console.log('numberToSpeech', word);
                return NumbersAdjuster.numberToSpeech(word);
            }
            else if (/^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z0-9]+$/.test(word)) {
                // console.log('alphanumericToSpeech', word);
                return NumbersAdjuster.alphanumericToSpeech(word);
            }
            // console.log('word:', word);
            return word;
        }).join(" ");
    }
}
exports.NumbersAdjuster = NumbersAdjuster;
