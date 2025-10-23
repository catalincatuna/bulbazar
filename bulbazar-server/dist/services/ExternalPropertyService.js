"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalPropertyService = void 0;
const PuppeteerService_1 = require("./PuppeteerService");
const PuppeteerServiceConfigFactory_1 = require("./PuppeteerServiceConfigFactory");
const OpenAIClientService_1 = require("./OpenAIClientService");
const PropertyFacilities_1 = require("../models/PropertyFacilities");
const OpenAIPrompts_1 = require("../core/openai/OpenAIPrompts");
const PropertyProviders_1 = require("../core/PropertyProviders");
class ExternalPropertyService {
    static async collectExternalPropertyDetails(link) {
        return this.routeExternalPropertyUrl(link);
    }
    static async createPuppeteerService(url, provider) {
        let config;
        if (provider === PropertyProviders_1.PropertyProvider.Booking) {
            config = PuppeteerServiceConfigFactory_1.PuppeteerServiceConfigFactory.createBookingConfig();
        }
        else if (provider === PropertyProviders_1.PropertyProvider.Airbnb) {
            config = PuppeteerServiceConfigFactory_1.PuppeteerServiceConfigFactory.createAirbnbConfig();
        }
        else {
            throw new Error('Unsupported provider: ' + provider);
        }
        const puppeteerService = new PuppeteerService_1.PuppeteerService(config);
        await puppeteerService.init(url);
        return puppeteerService;
    }
    static async fetchPropertyData(url, provider) {
        if (this.cache[url]) {
            console.log('using cache when fetching property');
            return this.cache[url];
        }
        console.log('FETCHING property data for ' + url);
        let puppeteerService = null;
        try {
            puppeteerService = await this.createPuppeteerService(url, provider);
            const results = {
                name: '',
                address: '',
                url: url,
                rules: {
                    checkin: '',
                    checkout: '',
                    parking: '',
                    smokingAllowed: false,
                    paymentOptions: '',
                    partiesAllowed: false,
                    petsAllowed: false,
                    quietHours: ''
                },
                facilities: PropertyFacilities_1.PropertyFacilitiesUtils.emptyFacilities(),
                description: '',
                image: ''
            };
            const selectors = (() => {
                if (provider === PropertyProviders_1.PropertyProvider.Booking) {
                    return this.bookingSelectors;
                }
                else if (provider === PropertyProviders_1.PropertyProvider.Airbnb) {
                    return this.airbnbSelectors;
                }
                else {
                    return this.bookingSelectors;
                }
            })();
            let rawFacilities = ' ';
            let rawPolicies = ' ';
            // Loop through all selectors
            for (const [key, selector] of Object.entries(selectors)) {
                try {
                    if (key === 'image') {
                        const imgSrc = await puppeteerService.getImage(selector);
                        results.image = imgSrc;
                    }
                    else if (key === 'facilities') {
                        const facilities = await puppeteerService.getDataWithCustomAction(selector.selector, selector.parentSelector);
                        if (facilities) {
                            rawFacilities += facilities.join(' ');
                        }
                    }
                    else {
                        console.log('FETCHING ' + key + ' from ' + url + ' using selector ' + selector);
                        const textData = await puppeteerService.getData(selector);
                        const text = textData ? textData.join(' ') : '';
                        switch (key) {
                            case 'name':
                                results.name = text;
                                break;
                            case 'address':
                                const address = await OpenAIClientService_1.OpenAIClientService.generateResponse((0, OpenAIPrompts_1.extractAddressPrompt)(), [text], 'gpt-4.1-nano');
                                results.address = address;
                                break;
                            case 'policies':
                                rawPolicies += text;
                                break;
                            case 'description':
                                const description = await OpenAIClientService_1.OpenAIClientService.generateResponse((0, OpenAIPrompts_1.extractDescriptionPrompt)(), [text], 'gpt-4.1-nano');
                                results.description = description;
                                break;
                        }
                    }
                }
                catch (error) {
                    console.log(`Failed to get ${key}: ${error}`);
                }
            }
            try {
                // call OpenAI to process facilities and policies
                const facilities = await OpenAIClientService_1.OpenAIClientService.generateResponse((0, OpenAIPrompts_1.extractFacilitiesPrompt)(JSON.stringify(results.facilities)), [rawFacilities], 'gpt-4.1-mini');
                console.log('FACILITIES: ' + facilities);
                const cleanedFacilities = facilities
                    .replace(/```json\s*/g, '') // Remove opening ```json
                    .replace(/```\s*$/g, '') // Remove closing ```
                    .trim();
                results.facilities = JSON.parse(cleanedFacilities);
            }
            catch (error) {
                console.error('Error generating response for facilities and policies', error);
                results.facilities = PropertyFacilities_1.PropertyFacilitiesUtils.emptyFacilities();
            }
            try {
                const policies = await OpenAIClientService_1.OpenAIClientService.generateResponse((0, OpenAIPrompts_1.extractPoliciesPrompt)(JSON.stringify(results.rules)), [rawPolicies], 'gpt-4.1-mini');
                console.log('POLICIES: ' + policies);
                const cleanedPolicies = policies
                    .replace(/```json\s*/g, '') // Remove opening ```json
                    .replace(/```\s*$/g, '') // Remove closing ```
                    .trim();
                results.rules = JSON.parse(cleanedPolicies);
            }
            catch (error) {
                console.error('Error generating response for facilities and policies', error);
                results.rules = {
                    checkin: '',
                    checkout: '',
                    parking: '',
                    smokingAllowed: false,
                };
            }
            this.cache[url] = results;
            return results;
        }
        catch (error) {
            console.error('Error in fetchPropertyData:', error);
            // Check if it's a frame detached error and provide a more helpful message
            if (error instanceof Error && error.message.includes('Navigating frame was detached')) {
                throw new Error('The webpage failed to load properly. This could be due to network issues, anti-bot measures, or the page taking too long to load. Please try again later.');
            }
            throw error;
        }
        finally {
            if (puppeteerService) {
                try {
                    await puppeteerService.close();
                }
                catch (closeError) {
                    console.error('Error closing puppeteer service:', closeError);
                }
            }
        }
    }
    static cleanPropertyUrl(url) {
        // Remove everything after the first '?' or '&' character, whichever comes first
        const questionMarkIndex = url.indexOf('?');
        const ampersandIndex = url.indexOf('&');
        if (questionMarkIndex !== -1 && ampersandIndex !== -1) {
            // Both found, use the earlier one
            const truncateIndex = Math.min(questionMarkIndex, ampersandIndex);
            return url.substring(0, truncateIndex);
        }
        else if (questionMarkIndex !== -1) {
            // Only '?' found
            return url.substring(0, questionMarkIndex);
        }
        else if (ampersandIndex !== -1) {
            // Only '&' found
            return url.substring(0, ampersandIndex);
        }
        return url;
    }
    static routeExternalPropertyUrl(url) {
        // Clean the URL first
        const cleanedUrl = this.cleanPropertyUrl(url);
        console.log('Original URL:', url);
        console.log('Cleaned URL:', cleanedUrl);
        if (cleanedUrl.includes('booking.com')) {
            if (!/booking\.com\/hotel\/.+\.html/.test(cleanedUrl)) {
                throw new Error("This does not look like a Booking.com property link.");
            }
            else {
                return this.fetchPropertyData(cleanedUrl, PropertyProviders_1.PropertyProvider.Booking);
            }
        }
        else if (cleanedUrl.includes('airbnb')) {
            if (!/airbnb\.com(?:\.[^\/]*)?\/rooms\/.+/.test(cleanedUrl)) {
                throw new Error("This does not look like an Airbnb property link.");
            }
            else {
                return this.fetchPropertyData(cleanedUrl, PropertyProviders_1.PropertyProvider.Airbnb);
            }
        }
        else {
            throw new Error('Invalid link');
        }
    }
}
exports.ExternalPropertyService = ExternalPropertyService;
ExternalPropertyService.cache = {};
ExternalPropertyService.bookingSelectors = {
    name: '#hp_hotel_name > div > h2',
    address: '#wrap-hotelpage-top',
    description: 'div.hp-description',
    facilities: {
        parentSelector: '',
        selector: '#hp_facilities_box'
    },
    policies: '#policies',
    image: '#photo_wrapper'
};
ExternalPropertyService.airbnbSelectors = {
    name: '[data-plugin-in-point-id="TITLE_DEFAULT"]',
    address: '[data-plugin-in-point-id="OVERVIEW_DEFAULT_V2"]',
    description: '[data-plugin-in-point-id="DESCRIPTION_DEFAULT"]',
    facilities: {
        parentSelector: '[data-plugin-in-point-id="AMENITIES_DEFAULT"] button',
        selector: 'section'
    },
    policies: '[data-plugin-in-point-id="POLICIES_DEFAULT"]',
    image: '[data-plugin-in-point-id="HERO_DEFAULT"]'
};
