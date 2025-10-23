import {IVoIPNumber, VoIPNumber} from "../models/voip/VoIPNumber";
import {IProperty, Property} from "../models/Property";

export class VoIPNumberAllocationService {

    static getNumberAllocatedForProperty(propertyId: string): Promise<IVoIPNumber | null> {
        return VoIPNumber.findOne({allocatedToPropertyId: propertyId});
    }

    /**
     * Adds a new VoIP phone number to the pool
     */
    static async addNewNumber(phone: string): Promise<IVoIPNumber> {
        const now = Date.now();

        const voipNumber = await VoIPNumber.create({
            phone,
            status: 'free',
            eventLog: [{
                type: 'created',
                timestamp: now
            }]
        });

        return voipNumber;
    }



    /**
     * Allocates a free number to a property
     * TODO this method should take care of all property updates
     */
    static async allocateNumberForProperty(propertyId: string): Promise<IVoIPNumber | null> {
        const allocatedPhone = await this.getNumberAllocatedForProperty(propertyId);
        if (allocatedPhone) {
            return allocatedPhone
        }
        const now = new Date().getTime();

        const number = await VoIPNumber.findOneAndUpdate(
            { status: 'free' },
            {
                $set: {
                    status: 'allocated',
                    allocatedToPropertyId: propertyId
                },
                $push: {
                    eventLog: {
                        type: 'allocated',
                        timestamp: now,
                        data: { propertyId: propertyId }
                    }
                }
            },
            {
                sort: { lastInteractionTimestamp: 1 }, // oldest used (or never used) first
                new: true
            }
        );
        const property: IProperty  = (await Property.findById(propertyId))!;
        property.phoneAllocationStatus = number ? 'allocated' : 'waiting_allocation';
        await property.save();
        return number;
    }

    /**
     * Deallocates a number from a property (by propertyId)
     * TODO this method should take care of all property updates
     */
    static async deallocateNumberForProperty(propertyId: string): Promise<void> {
        if (!propertyId) return;
        const now = Date.now();

        const res = await VoIPNumber.updateMany(
            { allocatedToPropertyId: propertyId },
            {
                $set: { status: 'free', allocatedToPropertyId: null },
                $push: { eventLog: { type: 'deallocated', timestamp: now, data: { propertyId } } },
            }
        );

        // Update the property allocation status
        const property: IProperty | null = await Property.findById(propertyId);
        if (property) {
            property.phoneAllocationStatus = 'no_allocation';
            await property.save();
        }

    }

    /**
     * Deallocates a number from a property
     */
    static async deallocateNumber(phone?: string): Promise<IVoIPNumber | null> {
        if (!phone) return null;
        const now = Date.now();

        const number = await VoIPNumber.findOneAndUpdate(
            { phone, status: 'allocated' },
            {
                $set: {
                    status: 'free',
                    allocatedToPropertyId: null
                },
                $push: {
                    eventLog: {
                        type: 'deallocated',
                        timestamp: now,
                        data: {}
                    }
                }
            },
            { new: true }
        );

        return number;
    }

    /**
     * Updates last interaction timestamp
     */
    static async updateLastInteraction(phone: string): Promise<void> {
        await VoIPNumber.updateOne(
            { phone: phone },
            { $set: { lastInteractionTimestamp: new Date().getTime() } }
        );
    }
}
