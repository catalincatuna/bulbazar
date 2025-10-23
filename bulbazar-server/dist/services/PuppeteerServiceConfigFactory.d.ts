import { PuppeteerServiceConfig } from './PuppeteerServiceConfig';
export declare class PuppeteerServiceConfigFactory {
    static createBookingConfig(): PuppeteerServiceConfig;
    static createAirbnbConfig(): PuppeteerServiceConfig;
    static createCustomConfig(config: Partial<PuppeteerServiceConfig>): PuppeteerServiceConfig;
}
