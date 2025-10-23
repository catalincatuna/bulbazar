import { PropertyRules } from './PropertyRules';
import { PropertyFacilities } from './PropertyFacilities';
export interface CreatePropertyRequest {
    name: string;
    address: string;
    description: string;
    propertyUrl: string;
    externalImageUrl?: string;
    rules: PropertyRules;
    facilities: PropertyFacilities;
}
