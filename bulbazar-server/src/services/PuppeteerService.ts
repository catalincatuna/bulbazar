import puppeteer, { Browser, Page } from 'puppeteer';
import { PuppeteerServiceConfig } from './PuppeteerServiceConfig';
import { PuppeteerBrowserPool } from './PuppeteerBrowserPool';

export class PuppeteerService {
    private browser: Browser;
    private page: Page;
    private config: PuppeteerServiceConfig;
    private browserPool: PuppeteerBrowserPool;

    constructor(config: PuppeteerServiceConfig) {
        this.config = config;
        this.browser = null as unknown as Browser;
        this.page = null as unknown as Page;
        this.browserPool = PuppeteerBrowserPool.getInstance();
    }

    async init(url: string): Promise<void> {
        let retryCount = 0;
        const maxRetries = 3;
        
        while (retryCount < maxRetries) {
            try {
                // Get a browser from the pool 
                this.browser = await this.browserPool.getBrowser();
                
                // Check if browser is still connected
                if (!this.browser.isConnected()) {
                    console.log('Browser disconnected, getting new one...');
                    await this.browserPool.markBrowserUnavailable(this.browser);
                    this.browser = await this.browserPool.getBrowser();
                }
                
                this.page = await this.browser.newPage();
                
                // Set user agent to avoid detection
                await this.page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
                
                // Set viewport
                await this.page.setViewport({ width: 1920, height: 1080 });
                
                // Navigate with timeout and retry logic
                await this.page.goto(url, { 
                    waitUntil: 'domcontentloaded',
                    timeout: 30000 
                });
                
                // Additional wait to ensure page is fully loaded
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                console.log('Successfully navigated to:', url);
                return; // Success, exit retry loop
                
            } catch (error) {
                retryCount++;
                console.error(`Error initializing puppeteer (attempt ${retryCount}/${maxRetries}):`, error);
                
                // Clean up on error
                if (this.page) {
                    try {
                        await this.page.close();
                    } catch (closeError) {
                        console.error('Error closing page:', closeError);
                    }
                    this.page = null as unknown as Page;
                }
                
                if (this.browser) {
                    try {
                        await this.browserPool.markBrowserUnavailable(this.browser);
                        await this.browserPool.releaseBrowser(this.browser);
                    } catch (releaseError) {
                        console.error('Error releasing browser:', releaseError);
                    }
                    this.browser = null as unknown as Browser;
                }
                
                if (retryCount >= maxRetries) {
                    throw new Error(`Failed to initialize puppeteer after ${maxRetries} attempts: ${error}`);
                }
                
                // Wait before retry
                await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
            }
        }
    }

    async close(): Promise<void> {
        if (this.page) {
            try {
                await this.page.close();
            } catch (error) {
                console.error('Error closing page:', error);
            }
            this.page = null as unknown as Page;
        }
        
        if (this.browser) {
            // Release the browser back to the pool instead of closing it
            await this.browserPool.releaseBrowser(this.browser);
            this.browser = null as unknown as Browser;
        }
    }

    // Unified data extraction method
    async getData(selector: string, parentSelector?: string): Promise<any> {
        if (!this.page) {
            throw new Error('Page not initialized. Call init() first.');
        }

        if (this.config.dataExtractionMethod === 'waitForSelector') {
            return this.extractDataWithWait(selector);
        } else {
            return this.extractDataRaw(selector);
        }
    }

    // Unified image extraction method
    async getImage(selector: string): Promise<any> {
        if (!this.page) {
            throw new Error('Page not initialized. Call init() first.');
        }

        if (this.config.imageExtractionMethod === 'waitForSelector') {
            return this.extractImageWithWait(selector);
        } else {
            return this.extractImageRaw(selector);
        }
    }

    // Unified custom action method
    async getDataWithCustomAction(selector: string, parentSelector?: string): Promise<any> {
        if (!this.page) {
            throw new Error('Page not initialized. Call init() first.');
        }

        if (!this.config.enableCustomActions) {
            return this.getData(selector, parentSelector);
        }

        return this.extractDataWithCustomAction(selector, parentSelector);
    }

    // Private implementation methods
    private async extractDataWithWait(selector: string): Promise<any> {
        try {
            // Check if page is still valid
            if (!this.page || this.page.isClosed()) {
                console.error('Page is closed or invalid');
                return null;
            }
            
            const timeout = this.config.waitForSelectorTimeout || 30000;
            await this.page.waitForSelector(selector, { visible: true, timeout });
            const text = await this.page.$eval(selector, (el: any) => el?.textContent?.trim());
            return [text];
        } catch (error) {
            console.error('Error fetching info data using selector ' + selector, error);
            return null;
        }
    }

    private async extractDataRaw(selector: string): Promise<any> {
        try {
            // Check if page is still valid
            if (!this.page || this.page.isClosed()) {
                console.error('Page is closed or invalid');
                return null;
            }
            
            const contentEl = await this.page.$(selector);
            const content = await this.page.evaluate((el: any) => el.innerText.trim(), contentEl);
            return [content];
        } catch (error) {
            console.error('Error fetching info data using selector ' + selector, error);
            return null;
        }
    }

    private async extractImageWithWait(selector: string): Promise<any> {
        try {
            // Check if page is still valid
            if (!this.page || this.page.isClosed()) {
                console.error('Page is closed or invalid');
                return null;
            }
            
            const imgSelector = selector + ' img';
            const timeout = this.config.waitForSelectorTimeout || 30000;
            await this.page.waitForSelector(imgSelector, { visible: true, timeout });
            const imgSrc = await this.page.$eval(imgSelector, (img: any) => img.src);
            return imgSrc;
        } catch (error) {
            console.error('Error fetching img using selector ' + selector, error);
            return null;
        }
    }

    private async extractImageRaw(selector: string): Promise<any> {
        try {
            // Check if page is still valid
            if (!this.page || this.page.isClosed()) {
                console.error('Page is closed or invalid');
                return null;
            }
            
            const imgSelector = selector + ' img';
            const imgEl = await this.page.$(imgSelector);
            const imgSrc = await this.page.evaluate((el: any) => el.src, imgEl);
            return imgSrc;
        } catch (error) {
            console.error('Error fetching img using selector ' + selector, error);
            return null;
        }
    }

    private async extractDataWithCustomAction(selector: string, parentSelector?: string): Promise<any> {
        try {
            // Check if page is still valid
            if (!this.page || this.page.isClosed()) {
                console.error('Page is closed or invalid');
                return null;
            }
            
            const actionConfig = this.config.customActionConfig;

            if(actionConfig?.scrollToView){
                const targetSelector = parentSelector && parentSelector.trim() !== '' ? parentSelector : selector;
                if (targetSelector && targetSelector.trim() !== '') {
                    const element = await this.page.$(targetSelector);
                    if (element) {
                        await element.evaluate((el: Element) => {
                            if (el instanceof HTMLElement) {
                                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }
                        });
                        // Wait a bit for scroll to complete
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                }
            }
            
            // Click the button if configured
            if (actionConfig?.clickBeforeExtraction) {
                const buttonSelector = parentSelector && parentSelector.trim() !== '' ? parentSelector : selector;
                if (buttonSelector && buttonSelector.trim() !== '') {
                    const button = await this.page.$(buttonSelector);
                    const text = await button?.evaluate((el: any) => el.innerText.trim());
                    console.log('Button text:', text);
                    
                    if (button) {
                        await button.evaluate((el: Element) => {
                            if (el instanceof HTMLElement) {
                                el.click();
                            }
                        });
                    }
                }
            }

            // Wait for network idle if configured
            if (actionConfig?.waitForNetworkIdle) {
                const timeout = this.config.networkIdleTimeout || 5000;
                await this.page.waitForNetworkIdle({ timeout });
            }

            // Wait for selector after click if configured
            if (actionConfig?.waitForSelectorAfterClick) {
                const timeout = this.config.waitForSelectorTimeout || 30000;
                await this.page.waitForSelector(selector, { visible: true, timeout });
            }

            // Extract data using multiple elements
            const elementsTexts = await this.page.$$eval(selector, elements =>
                elements.map(element => (element as HTMLElement).innerText.trim()).filter(text => text.length > 0)
            );

            console.log('Elements Texts:', elementsTexts);
            return elementsTexts;
        } catch (error) {
            console.error('Error fetching info data with custom action using selector ' + selector, error);
            return null;
        }
    }
}