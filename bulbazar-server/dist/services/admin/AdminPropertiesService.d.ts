import { IProperty } from '../../models/Property';
import { SearchOptions } from '../../controllers/admin/model/SearchOptions';
export interface PropertyListResponse {
    id: string;
    name: string;
    imageUrl: string;
    address: string;
    userId: string;
    userName: string;
    userEmail: string;
    subscriptionStatus: string;
    phoneAllocationStatus: string;
    hostPhoneNumber: string;
    totalCredits: number;
    currentCycleCredits: number;
    lastActivity?: string;
    sessionsCount: number;
    totalSessionTime: number;
    createdAt: string;
}
export interface PropertyListFilters {
    search?: string;
    userEmail?: string;
    subscriptionStatus?: string;
}
export interface PropertyListOptions {
    page: number;
    perPage: number;
    sort: string;
    filter?: PropertyListFilters;
}
export interface PropertyListResult {
    properties: PropertyListResponse[];
    pagination: {
        page: number;
        perPage: number;
        total: number;
        pages: number;
    };
}
export declare class AdminPropertiesService {
    static countProperties(options: SearchOptions<PropertyListFilters>): Promise<number>;
    static listProperties(options: SearchOptions<PropertyListFilters>): Promise<PropertyListResult>;
    static getPropertyById(propertyId: string): Promise<IProperty | null>;
    static updateProperty(propertyId: string, updateData: Partial<IProperty>): Promise<IProperty | null>;
    static deleteProperty(propertyId: string): Promise<IProperty | null>;
}
