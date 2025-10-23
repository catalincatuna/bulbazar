"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OblioInvoiceProvider = void 0;
const oblioapi_1 = __importDefault(require("@obliosoftware/oblioapi"));
const Utils_1 = require("../../core/Utils");
const CriticalError_1 = require("../../errors/CriticalError");
class OblioInvoiceProvider {
    constructor(companyId, email, secret, seriesId) {
        Utils_1.Utils.requireNonNulls(companyId);
        Utils_1.Utils.requireNonNulls(email);
        Utils_1.Utils.requireNonNulls(secret);
        this.api = new oblioapi_1.default(email, secret);
        this.api.setCif(companyId);
        this.seriesId = seriesId;
        // this.validateSeriesIdExists(seriesId); // will not stop the app startup, but will throw silently
    }
    async validateSeriesIdExists(seriesId) {
        let response;
        try {
            response = await this.api.nomenclature('series');
        }
        catch (err) {
            console.error('Error while validating oblio config');
            throw err;
        }
        const foundSeries = response.data?.find((e) => e.name === seriesId);
        if (!foundSeries) {
            throw new CriticalError_1.CriticalError('Invalid invoice series when initializing Oblio provider');
        }
    }
    async createInvoice(invoiceData) {
        console.log('CREATING INVOICE: ', invoiceData);
        const date = new Date().toISOString().substring(0, 10);
        const isCompany = !!invoiceData.companyName && !!invoiceData.companyId;
        const apiRequest = {
            // "cif": this.companyId, // added by the library
            "client": {
                "cif": isCompany ? invoiceData.companyId : undefined,
                "name": isCompany ? invoiceData.companyName : invoiceData.fullName,
                // "rc": "J13/887/2017",
                "code": new Date().getTime(),
                "address": invoiceData.address,
                "state": invoiceData.state,
                "city": invoiceData.city,
                "country": invoiceData.country,
                // "iban": "",
                // "bank": "",
                // "email": "",
                // "phone": "",
                // "contact": "",
                // "vatPayer": true
            },
            "issueDate": date,
            // "dueDate": date,
            // "deliveryDate":"2018-10-16",
            "collectDate": date,
            "seriesName": this.seriesId,
            "language": "RO",
            "precision": 2,
            "currency": "RON",
            "products": [
                {
                    "name": invoiceData.productName,
                    // "code": "test",
                    "description": invoiceData.productDescription,
                    "price": invoiceData.productPrice,
                    "measuringUnit": "buc",
                    // "vatName": "Normala",
                    // "vatPercentage": 19,
                    "vatIncluded": 1,
                    "quantity": 1,
                    // "productType": "Serviciu",
                },
                // {
                //     "name": "Discount 10% Test",
                //     "discount": 10,
                //     "discountType": "procentual"
                // }
            ],
            // "issuerName": "Ion Popescu",
            // "issuerId": 1234567890123,
            // "noticeNumber": "AVZ 0041",
            "internalNote": invoiceData.internalNote,
            // "deputyName": "George Popescu",
            // "deputyIdentityCard": "ID 1234",
            // "deputyAuto": "CT 12345",
            // "selesAgent": "Marian Popescu",
            "mentions": invoiceData.mentions,
            // "workStation": "Sediu",
        };
        try {
            const resp = await this.api.createInvoice(apiRequest);
            const data = resp.data;
            const createdInvoice = {
                number: data.number,
                series: data.seriesName,
                downloadUrl: data.link
            };
            await this.api.collect(createdInvoice.series, createdInvoice.number, { type: 'Card', documentNumber: createdInvoice.number });
            return createdInvoice;
        }
        catch (e) {
            console.log('Oblio error', e);
            console.log('Request:', apiRequest);
            throw new CriticalError_1.CriticalError('OBLIO_REQUEST');
        }
    }
}
exports.OblioInvoiceProvider = OblioInvoiceProvider;
