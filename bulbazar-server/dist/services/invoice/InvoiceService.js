"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceService = void 0;
const OblioInvoiceProvider_1 = require("./OblioInvoiceProvider");
const env_1 = require("../../config/env");
class InvoiceService {
    static createInvoice(invoiceData) {
        return this.provider.createInvoice(invoiceData);
    }
}
exports.InvoiceService = InvoiceService;
InvoiceService.provider = new OblioInvoiceProvider_1.OblioInvoiceProvider(env_1.env.OBLIO_CUI, env_1.env.OBLIO_EMAIL, env_1.env.OBLIO_SECRET, env_1.env.OBLIO_INVOICE_SERIES);
