"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PuppeteerBrowserPool = void 0;
const puppeteer_1 = __importDefault(require("puppeteer"));
const env_1 = require("../config/env");
class PuppeteerBrowserPool {
    constructor() {
        this.browsers = [];
        this.maxBrowsers = 10;
        this.maxPagesPerBrowser = 5;
        this.browserTimeout = 300000; // 5 minutes
        // Start cleanup interval to remove idle browsers
        this.cleanupInterval = setInterval(() => {
            this.cleanupIdleBrowsers();
        }, 60000); // Check every minute
    }
    static getInstance() {
        if (!PuppeteerBrowserPool.instance) {
            PuppeteerBrowserPool.instance = new PuppeteerBrowserPool();
        }
        return PuppeteerBrowserPool.instance;
    }
    setMaxBrowsers(maxBrowsers) {
        this.maxBrowsers = maxBrowsers;
    }
    setMaxPagesPerBrowser(maxPages) {
        this.maxPagesPerBrowser = maxPages;
    }
    setBrowserTimeout(timeout) {
        this.browserTimeout = timeout;
    }
    async getBrowser() {
        // Try to find an available browser with space for new pages
        for (const browserInstance of this.browsers) {
            if (browserInstance.isAvailable && browserInstance.pageCount < this.maxPagesPerBrowser) {
                browserInstance.lastUsed = Date.now();
                browserInstance.pageCount++;
                return browserInstance.browser;
            }
        }
        // If no available browser and we haven't reached max, create a new one
        if (this.browsers.length < this.maxBrowsers) {
            const browser = await this.createNewBrowser();
            return browser;
        }
        // If all browsers are at max capacity, wait for one to become available
        return this.waitForAvailableBrowser();
    }
    async releaseBrowser(browser) {
        const browserInstance = this.browsers.find(b => b.browser === browser);
        if (browserInstance) {
            browserInstance.pageCount = Math.max(0, browserInstance.pageCount - 1);
            browserInstance.lastUsed = Date.now();
        }
    }
    async markBrowserUnavailable(browser) {
        const browserInstance = this.browsers.find(b => b.browser === browser);
        if (browserInstance) {
            browserInstance.isAvailable = false;
        }
    }
    async markBrowserAvailable(browser) {
        const browserInstance = this.browsers.find(b => b.browser === browser);
        if (browserInstance) {
            browserInstance.isAvailable = true;
        }
    }
    async createNewBrowser() {
        try {
            const browser = await puppeteer_1.default.connect({
                browserWSEndpoint: env_1.env.CHROME_WS_ENDPOINT
            });
            const browserInstance = {
                browser,
                isAvailable: true,
                lastUsed: Date.now(),
                pageCount: 1 // Start with 1 since we're creating it for immediate use
            };
            this.browsers.push(browserInstance);
            console.log(`Created new browser. Total browsers: ${this.browsers.length}`);
            // Listen for browser disconnect to remove it from pool
            browser.on('disconnected', () => {
                this.removeBrowser(browser);
            });
            return browser;
        }
        catch (error) {
            console.error('Error creating new browser:', error);
            throw error;
        }
    }
    async waitForAvailableBrowser() {
        return new Promise((resolve, reject) => {
            const checkInterval = setInterval(async () => {
                for (const browserInstance of this.browsers) {
                    if (browserInstance.isAvailable && browserInstance.pageCount < this.maxPagesPerBrowser) {
                        clearInterval(checkInterval);
                        browserInstance.lastUsed = Date.now();
                        browserInstance.pageCount++;
                        resolve(browserInstance.browser);
                        return;
                    }
                }
            }, 100);
            // Timeout after 30 seconds
            setTimeout(() => {
                clearInterval(checkInterval);
                reject(new Error('Timeout waiting for available browser'));
            }, 30000);
        });
    }
    removeBrowser(browser) {
        const index = this.browsers.findIndex(b => b.browser === browser);
        if (index !== -1) {
            this.browsers.splice(index, 1);
            console.log(`Removed browser from pool. Total browsers: ${this.browsers.length}`);
        }
    }
    async cleanupIdleBrowsers() {
        const now = Date.now();
        const browsersToRemove = [];
        for (const browserInstance of this.browsers) {
            if (browserInstance.pageCount === 0 &&
                (now - browserInstance.lastUsed) > this.browserTimeout) {
                browsersToRemove.push(browserInstance.browser);
            }
        }
        for (const browser of browsersToRemove) {
            try {
                await browser.close();
            }
            catch (error) {
                console.error('Error closing idle browser:', error);
            }
        }
        if (browsersToRemove.length > 0) {
            console.log(`Cleaned up ${browsersToRemove.length} idle browsers`);
        }
    }
    /**
     * Pre-warm browser instances on startup
     * @param count Number of browsers to pre-create (defaults to 3)
     */
    async warmup(count = 3) {
        try {
            // Create browsers in parallel for faster warmup
            const warmupPromises = [];
            for (let i = 0; i < count; i++) {
                warmupPromises.push(this.createNewBrowser()
                    .then(browser => {
                    // Release immediately so it's available for use
                    const instance = this.browsers.find(b => b.browser === browser);
                    if (instance) {
                        instance.pageCount = 0; // Mark as available
                    }
                    console.log(` Browser ${i + 1}/${count} ready`);
                    return browser;
                })
                    .catch(error => {
                    console.error(` Failed to warm up browser ${i + 1}:`, error.message);
                    return null;
                }));
            }
            await Promise.all(warmupPromises);
        }
        catch (error) {
            console.error('Error during browser warmup:', error);
            throw error;
        }
    }
    async shutdown() {
        clearInterval(this.cleanupInterval);
        for (const browserInstance of this.browsers) {
            try {
                await browserInstance.browser.close();
            }
            catch (error) {
                console.error('Error closing browser during shutdown:', error);
            }
        }
        this.browsers = [];
        console.log('Browser pool shutdown complete');
    }
    getStats() {
        const totalPages = this.browsers.reduce((sum, b) => sum + b.pageCount, 0);
        const availableBrowsers = this.browsers.filter(b => b.isAvailable).length;
        return {
            totalBrowsers: this.browsers.length,
            availableBrowsers,
            totalPages
        };
    }
}
exports.PuppeteerBrowserPool = PuppeteerBrowserPool;
