export interface PuppeteerServiceConfig {
    dataExtractionMethod: 'waitForSelector' | 'rawSelector';
    imageExtractionMethod: 'waitForSelector' | 'rawSelector';
    enableCustomActions: boolean;
    customActionConfig?: {
        scrollToView: boolean;
        clickBeforeExtraction: boolean;
        waitForNetworkIdle: boolean;
        waitForSelectorAfterClick: boolean;
    };
    waitForSelectorTimeout?: number;
    networkIdleTimeout?: number;
}
