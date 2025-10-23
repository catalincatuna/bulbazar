import {CriticalError} from "../errors/CriticalError";

export class Utils {
    static requireNonNulls(...values: any[]): void {
        for (let i = 0; i < values.length; i++) {
            if (values[i] === null || values[i] === undefined) {
                throw new Error(`Value at index ${i} must not be null or undefined`);
            }
        }
    }

    static someIsNull(...values: any[]): boolean {
        for (let i = 0; i < values.length; i++) {
            if (values[i] === '' || values[i] === null || values[i] === undefined) {
                return true;
            }
        }
        return false;
    }

    static throwCriticalIfNull(object: any, id?: string) {
        if (!object) {
            console.error(`Empty object ${id}`)
            throw new CriticalError(`Object is empty ${id}`)
        }
    }

    static cleanJsonResponse(response: string): string {
        let cleaned = response.trim();
        
        // Remove markdown code blocks
        if (cleaned.startsWith('```json')) {
            cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }
        
        return cleaned;
    }

}
