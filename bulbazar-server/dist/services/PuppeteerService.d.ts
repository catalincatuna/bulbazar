import { PuppeteerServiceConfig } from './PuppeteerServiceConfig';
export declare class PuppeteerService {
    private browser;
    private page;
    private config;
    private browserPool;
    constructor(config: PuppeteerServiceConfig);
    init(url: string): Promise<void>;
    close(): Promise<void>;
    getData(selector: string, parentSelector?: string): Promise<any>;
    getImage(selector: string): Promise<any>;
    getDataWithCustomAction(selector: string, parentSelector?: string): Promise<any>;
    private extractDataWithWait;
    private extractDataRaw;
    private extractImageWithWait;
    private extractImageRaw;
    private extractDataWithCustomAction;
}
