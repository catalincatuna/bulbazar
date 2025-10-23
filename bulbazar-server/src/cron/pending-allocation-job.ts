import {IProperty, Property} from "../models/Property";
import {VoIPNumberAllocationService} from "../services/VoIPNumberAllocationService";

export async function pendingAllocationJob() {
    console.log('======= Started pending allocation job');
    const waitingProperties: IProperty[] = await Property.find({phoneAllocationStatus: 'waiting_allocation'});
    let activatedCount = 0;
    for (const property of waitingProperties) {
        const allocatedNumber = await VoIPNumberAllocationService.allocateNumberForProperty(property._id as string);
        if (allocatedNumber) {
            property.phoneAllocationStatus = 'allocated';
            await property.save();
            activatedCount++;
        } else {
            // there are no available numbers
            break;
        }
    }
    console.log(`======= Successfully allocated properties: ${activatedCount}/${waitingProperties.length}`);
}