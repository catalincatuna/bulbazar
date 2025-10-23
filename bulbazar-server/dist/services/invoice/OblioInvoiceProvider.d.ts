import { InvoiceProvider, InvoiceCreateResult } from './InvoiceProvider';
import { CreateInvoiceData } from "./InvoiceService";
export declare class OblioInvoiceProvider implements InvoiceProvider {
    private api;
    private seriesId;
    constructor(companyId: string, email: string, secret: string, seriesId: string);
    validateSeriesIdExists(seriesId: string): Promise<void>;
    createInvoice(invoiceData: CreateInvoiceData): Promise<InvoiceCreateResult>;
}
