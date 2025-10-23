import { PropertyFacilities } from "./PropertyFacilities";
export interface PropertyRules {
    checkin?: string;
    checkout?: string;
    parking?: string;
    smokingAllowed?: boolean;
    paymentOptions?: string;
    partiesAllowed?: boolean;
    petsAllowed?: boolean;
    quietHours?: string;
}
export interface BooleanWithDescription {
    enabled: boolean;
    description?: string;
}
export interface ExternalPropertyDetails {
    name: string;
    address: string;
    url: string;
    rules: PropertyRules;
    facilities: PropertyFacilities;
    description: string;
    image: string;
}
export interface ExternalPropertyScrapedData {
    name: string;
    address: string;
    description: string;
    facilities: {
        parentSelector?: string;
        selector: string;
    };
    policies: string;
    image: string;
}
export interface ExternalPropertyDataFetcher {
    selectors: ExternalPropertyScrapedData;
    fetchData: (url: string, selector: string) => Promise<any>;
    fetchFacilities: (url: string, selector: string, parentSelector?: string) => Promise<any>;
    fetchImg: (url: string, selector: string) => Promise<any>;
}
