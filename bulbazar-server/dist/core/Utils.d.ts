export declare class Utils {
    static requireNonNulls(...values: any[]): void;
    static someIsNull(...values: any[]): boolean;
    static throwCriticalIfNull(object: any, id?: string): void;
    static cleanJsonResponse(response: string): string;
}
