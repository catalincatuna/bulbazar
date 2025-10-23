"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pendingAllocationJob = pendingAllocationJob;
const Property_1 = require("../models/Property");
const VoIPNumberAllocationService_1 = require("../services/VoIPNumberAllocationService");
async function pendingAllocationJob() {
    console.log('======= Started pending allocation job');
    const waitingProperties = await Property_1.Property.find({ phoneAllocationStatus: 'waiting_allocation' });
    let activatedCount = 0;
    for (const property of waitingProperties) {
        const allocatedNumber = await VoIPNumberAllocationService_1.VoIPNumberAllocationService.allocateNumberForProperty(property._id);
        if (allocatedNumber) {
            property.phoneAllocationStatus = 'allocated';
            await property.save();
            activatedCount++;
        }
        else {
            // there are no available numbers
            break;
        }
    }
    console.log(`======= Successfully allocated properties: ${activatedCount}/${waitingProperties.length}`);
}
