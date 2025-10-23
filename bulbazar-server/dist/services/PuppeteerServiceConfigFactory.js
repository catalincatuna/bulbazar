"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PuppeteerServiceConfigFactory = void 0;
class PuppeteerServiceConfigFactory {
    static createBookingConfig() {
        return {
            dataExtractionMethod: 'rawSelector',
            imageExtractionMethod: 'waitForSelector',
            enableCustomActions: true,
            customActionConfig: {
                scrollToView: true,
                clickBeforeExtraction: false,
                waitForNetworkIdle: false,
                waitForSelectorAfterClick: false
            },
            waitForSelectorTimeout: 30000
        };
    }
    static createAirbnbConfig() {
        return {
            dataExtractionMethod: 'rawSelector',
            imageExtractionMethod: 'rawSelector',
            enableCustomActions: true,
            customActionConfig: {
                scrollToView: false,
                clickBeforeExtraction: true,
                waitForNetworkIdle: true,
                waitForSelectorAfterClick: true
            },
            waitForSelectorTimeout: 30000,
            networkIdleTimeout: 5000
        };
    }
    static createCustomConfig(config) {
        return {
            dataExtractionMethod: 'waitForSelector',
            imageExtractionMethod: 'waitForSelector',
            enableCustomActions: false,
            waitForSelectorTimeout: 30000,
            ...config
        };
    }
}
exports.PuppeteerServiceConfigFactory = PuppeteerServiceConfigFactory;
