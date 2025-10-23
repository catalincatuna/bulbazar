import { Request, Response } from "express";
export declare class StripeWebhooksController {
    static handleWebhook(req: Request, res: Response): Promise<void>;
}
