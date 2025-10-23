import { IProperty } from '../models/Property';
import { CreatePropertyRequest } from '../models/CreatePropertyRequest';
import { StoredFile } from '../models/StoredFile';
export declare class PropertyService {
    private static CREDITS_WARNING_THRESHOLD;
    static getProperty(id: string): Promise<IProperty>;
    static getUserProperties(userId: string): Promise<IProperty[]>;
    static activatePropertySubscription(propertyId: string): Promise<void>;
    static activatePropertyWithInvitationCode(propertyId: string, code: string): Promise<void>;
    static createProperty(userId: string, request: CreatePropertyRequest): Promise<IProperty>;
    static updatePropertyImage(userId: string, propertyId: string, file: Express.Multer.File): Promise<IProperty>;
    static updatePropertyImageFromUrl(userId: string, propertyId: string, imageUrl: string): Promise<IProperty>;
    static downloadAndSaveImage(imageUrl: string, propertyId: string): Promise<StoredFile>;
    static patchProperty(propertyId: string, updates: Partial<IProperty>): Promise<IProperty | null>;
    static assignPhoneNumber(propertyId: string, phoneNumber: string): Promise<IProperty>;
    static processPropertyFields(oldPropertyData: IProperty, updates: Partial<IProperty>, propertyId: string): Promise<void>;
    static getPropertyCreditsWarningStatus(propertyId: string): Promise<boolean>;
    static deleteProperty(propertyId: string): Promise<void>;
    private static stopAllSubscriptionsForProperty;
}
