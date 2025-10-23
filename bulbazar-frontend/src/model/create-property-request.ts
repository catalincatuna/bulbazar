import {PropertyFacilities} from "@/model/property-facilities.ts";
import {PropertyRules} from "@/model/property-rules.ts";

export interface CreatePropertyRequest {
    name: string;
    address: string;
    propertyUrl?: string;
    rules: PropertyRules;
    facilities: PropertyFacilities;
    description: string;
    externalImageUrl?: string;
    image?: any; // used only in FE to collect an uploaded file
}
