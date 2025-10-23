import { Request, Response } from "express";
export declare class PaymentController {
    static createPaymentSession(req: Request, res: Response): Promise<void>;
    static getPayments(req: Request, res: Response): Promise<void>;
    static getSubscriptions(req: Request, res: Response): Promise<void>;
    static cancelSubscription(req: Request, res: Response): Promise<void>;
    static restoreSubscription(req: Request, res: Response): Promise<void>;
    static getPastDuePaymentURL(req: Request, res: Response): Promise<void>;
}
