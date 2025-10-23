"use strict";
// testInvoice.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const env_1 = require("../config/env");
const oblioapi_1 = __importDefault(require("@obliosoftware/oblioapi"));
const OblioInvoiceProvider_1 = require("../services/invoice/OblioInvoiceProvider");
const api = new oblioapi_1.default(env_1.env.OBLIO_EMAIL, env_1.env.OBLIO_SECRET);
api.setCif('RO40618680');
const invoiceData = {
    city: 'Cluj-Napoca',
    companyName: 'some company',
    companyId: '43139828',
    address: 'Strada Plevnei 97',
    state: 'Cluj',
    country: 'Romania',
    mentions: 'mentiuni',
    fullName: 'Lucian Baciu',
    // productDescription: 'Subscriptie AGENT AI',
    productName: 'Subscriptie Agent AI',
    productPrice: 199,
    internalNote: 'Transactie generata din oblioTest.ts',
};
const oblio = new OblioInvoiceProvider_1.OblioInvoiceProvider(env_1.env.OBLIO_CUI, env_1.env.OBLIO_EMAIL, env_1.env.OBLIO_SECRET, env_1.env.OBLIO_INVOICE_SERIES);
(async () => {
    try {
        await oblio.createInvoice(invoiceData);
    }
    catch (e) {
        console.log(e);
    }
})();
