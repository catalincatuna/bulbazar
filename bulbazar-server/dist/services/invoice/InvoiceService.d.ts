import { InvoiceProvider, InvoiceCreateResult } from './InvoiceProvider';
export interface CreateInvoiceData {
    companyName?: string;
    companyId?: string;
    fullName: string;
    city: string;
    country: string;
    address: string;
    postalCode?: string;
    state: string;
    productName: string;
    productDescription?: string;
    productPrice: number;
    mentions?: string;
    internalNote?: string;
}
export declare class InvoiceService {
    static provider: InvoiceProvider;
    static createInvoice(invoiceData: CreateInvoiceData): Promise<InvoiceCreateResult>;
}
