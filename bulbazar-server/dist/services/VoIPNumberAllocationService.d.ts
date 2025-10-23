import { IVoIPNumber } from "../models/voip/VoIPNumber";
export declare class VoIPNumberAllocationService {
    static getNumberAllocatedForProperty(propertyId: string): Promise<IVoIPNumber | null>;
    /**
     * Adds a new VoIP phone number to the pool
     */
    static addNewNumber(phone: string): Promise<IVoIPNumber>;
    /**
     * Allocates a free number to a property
     * TODO this method should take care of all property updates
     */
    static allocateNumberForProperty(propertyId: string): Promise<IVoIPNumber | null>;
    /**
     * Deallocates a number from a property (by propertyId)
     * TODO this method should take care of all property updates
     */
    static deallocateNumberForProperty(propertyId: string): Promise<void>;
    /**
     * Deallocates a number from a property
     */
    static deallocateNumber(phone?: string): Promise<IVoIPNumber | null>;
    /**
     * Updates last interaction timestamp
     */
    static updateLastInteraction(phone: string): Promise<void>;
}
