import { PuppeteerServiceConfig } from './PuppeteerServiceConfig';

export class PuppeteerServiceConfigFactory {
    static createBookingConfig(): PuppeteerServiceConfig {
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

    static createAirbnbConfig(): PuppeteerServiceConfig {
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

    static createCustomConfig(config: Partial<PuppeteerServiceConfig>): PuppeteerServiceConfig {
        return {
            dataExtractionMethod: 'waitForSelector',
            imageExtractionMethod: 'waitForSelector',
            enableCustomActions: false,
            waitForSelectorTimeout: 30000,
            ...config
        };
    }
} 