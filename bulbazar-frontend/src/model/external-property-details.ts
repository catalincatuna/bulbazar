import {PropertyFacilities} from "@/model/property-facilities.ts";
import {PropertyRules} from "@/model/property-rules.ts";

export interface ExternalPropertyDetails {
    name: string;
    address: string;
    url: string;
    rules: PropertyRules;
    facilities: PropertyFacilities;
    description: string;
    image: string;
}
