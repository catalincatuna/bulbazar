"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VoIPNumberAllocationService = void 0;
const VoIPNumber_1 = require("../models/voip/VoIPNumber");
const Property_1 = require("../models/Property");
class VoIPNumberAllocationService {
    static getNumberAllocatedForProperty(propertyId) {
        return VoIPNumber_1.VoIPNumber.findOne({ allocatedToPropertyId: propertyId });
    }
    /**
     * Adds a new VoIP phone number to the pool
     */
    static async addNewNumber(phone) {
        const now = Date.now();
        const voipNumber = await VoIPNumber_1.VoIPNumber.create({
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
    static async allocateNumberForProperty(propertyId) {
        const allocatedPhone = await this.getNumberAllocatedForProperty(propertyId);
        if (allocatedPhone) {
            return allocatedPhone;
        }
        const now = new Date().getTime();
        const number = await VoIPNumber_1.VoIPNumber.findOneAndUpdate({ status: 'free' }, {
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
        }, {
            sort: { lastInteractionTimestamp: 1 }, // oldest used (or never used) first
            new: true
        });
        const property = (await Property_1.Property.findById(propertyId));
        property.phoneAllocationStatus = number ? 'allocated' : 'waiting_allocation';
        await property.save();
        return number;
    }
    /**
     * Deallocates a number from a property (by propertyId)
     * TODO this method should take care of all property updates
     */
    static async deallocateNumberForProperty(propertyId) {
        if (!propertyId)
            return;
        const now = Date.now();
        const res = await VoIPNumber_1.VoIPNumber.updateMany({ allocatedToPropertyId: propertyId }, {
            $set: { status: 'free', allocatedToPropertyId: null },
            $push: { eventLog: { type: 'deallocated', timestamp: now, data: { propertyId } } },
        });
        // Update the property allocation status
        const property = await Property_1.Property.findById(propertyId);
        if (property) {
            property.phoneAllocationStatus = 'no_allocation';
            await property.save();
        }
    }
    /**
     * Deallocates a number from a property
     */
    static async deallocateNumber(phone) {
        if (!phone)
            return null;
        const now = Date.now();
        const number = await VoIPNumber_1.VoIPNumber.findOneAndUpdate({ phone, status: 'allocated' }, {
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
        }, { new: true });
        return number;
    }
    /**
     * Updates last interaction timestamp
     */
    static async updateLastInteraction(phone) {
        await VoIPNumber_1.VoIPNumber.updateOne({ phone: phone }, { $set: { lastInteractionTimestamp: new Date().getTime() } });
    }
}
exports.VoIPNumberAllocationService = VoIPNumberAllocationService;
