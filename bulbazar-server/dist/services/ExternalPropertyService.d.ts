import { ExternalPropertyDetails } from '../models/ExternalPropertyDetails';
export declare class ExternalPropertyService {
    private static cache;
    private static readonly bookingSelectors;
    private static readonly airbnbSelectors;
    static collectExternalPropertyDetails(link: string): Promise<ExternalPropertyDetails>;
    private static createPuppeteerService;
    private static fetchPropertyData;
    private static cleanPropertyUrl;
    private static routeExternalPropertyUrl;
}
