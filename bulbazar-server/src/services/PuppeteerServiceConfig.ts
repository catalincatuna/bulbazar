export interface PuppeteerServiceConfig {
    // Data extraction methods
    dataExtractionMethod: 'waitForSelector' | 'rawSelector';
    imageExtractionMethod: 'waitForSelector' | 'rawSelector';
    
    // Custom actions
    enableCustomActions: boolean;
    customActionConfig?: {
        scrollToView: boolean;
        clickBeforeExtraction: boolean;
        waitForNetworkIdle: boolean;
        waitForSelectorAfterClick: boolean;
    };
    
    // General settings
    waitForSelectorTimeout?: number;
    networkIdleTimeout?: number;
} 