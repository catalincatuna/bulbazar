import {BooleanWithDescription} from "../core/BooleanWithDescription";

export interface PropertyFacilities {
    parking: BooleanWithDescription;
    wifi: BooleanWithDescription;
    airConditioner: BooleanWithDescription;
    fan: BooleanWithDescription;
    smokingArea: BooleanWithDescription;
    heating: BooleanWithDescription;
    elevator: BooleanWithDescription;
    wheelchairAccessible: BooleanWithDescription;
    towelsProvided: BooleanWithDescription;
    safeBox: BooleanWithDescription;
    beds: string[]; // sofa, single bed, king-size bed, etc
  
    refrigerator: BooleanWithDescription;
    oven: BooleanWithDescription; // cuptor
    hob: BooleanWithDescription; // plita
    microwave: BooleanWithDescription;
    coffeeMachine: BooleanWithDescription;
    washingMachine: BooleanWithDescription;
    dishWasher: BooleanWithDescription;
    clothesDrier: BooleanWithDescription;
    hairDryer: BooleanWithDescription;
    iron: BooleanWithDescription;
    shower: BooleanWithDescription;
    bath: BooleanWithDescription;
    privateBathroom: BooleanWithDescription;
    spa: BooleanWithDescription;
    pool: BooleanWithDescription;
  
    tv: BooleanWithDescription;
    tvStreamingService: BooleanWithDescription; // netflix, hbo go
    barbeque: BooleanWithDescription;
    terrace: BooleanWithDescription;
    minibar: BooleanWithDescription;
  }

  
export class PropertyFacilitiesUtils {
    private static emptyField(): BooleanWithDescription {
        return { enabled: false, description: '' };
    }
  
    public static emptyFacilities(): PropertyFacilities {
        return {
            parking: this.emptyField(),
            wifi: this.emptyField(),
            airConditioner: this.emptyField(),
            fan: this.emptyField(),
            smokingArea: this.emptyField(),
            heating: this.emptyField(),
            elevator: this.emptyField(),
            wheelchairAccessible: this.emptyField(),
            towelsProvided: this.emptyField(),
            safeBox: this.emptyField(),
            beds: [],
  
            refrigerator: this.emptyField(),
            oven: this.emptyField(),
            hob: this.emptyField(),
            microwave: this.emptyField(),
            coffeeMachine: this.emptyField(),
            washingMachine: this.emptyField(),
            dishWasher: this.emptyField(),
            clothesDrier: this.emptyField(),
            hairDryer: this.emptyField(),
            iron: this.emptyField(),
            shower: this.emptyField(),
            bath: this.emptyField(),
            privateBathroom: this.emptyField(),
            spa: this.emptyField(),
            pool: this.emptyField(),
  
            tv: this.emptyField(),
            tvStreamingService: this.emptyField(),
            barbeque: this.emptyField(),
            terrace: this.emptyField(),
            minibar: this.emptyField(),
        };
    }
  }
