import { Browser } from 'puppeteer';
export declare class PuppeteerBrowserPool {
    private static instance;
    private browsers;
    private maxBrowsers;
    private maxPagesPerBrowser;
    private browserTimeout;
    private cleanupInterval;
    private constructor();
    static getInstance(): PuppeteerBrowserPool;
    setMaxBrowsers(maxBrowsers: number): void;
    setMaxPagesPerBrowser(maxPages: number): void;
    setBrowserTimeout(timeout: number): void;
    getBrowser(): Promise<Browser>;
    releaseBrowser(browser: Browser): Promise<void>;
    markBrowserUnavailable(browser: Browser): Promise<void>;
    markBrowserAvailable(browser: Browser): Promise<void>;
    private createNewBrowser;
    private waitForAvailableBrowser;
    private removeBrowser;
    private cleanupIdleBrowsers;
    /**
     * Pre-warm browser instances on startup
     * @param count Number of browsers to pre-create (defaults to 3)
     */
    warmup(count?: number): Promise<void>;
    shutdown(): Promise<void>;
    getStats(): {
        totalBrowsers: number;
        availableBrowsers: number;
        totalPages: number;
    };
}
