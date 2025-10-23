import { Request, Response } from 'express';
export interface PhoneNumbersListFilters {
    search?: string;
    provider?: string;
}
export declare class AdminPhoneNumbersController {
    static list(req: Request, res: Response): Promise<void>;
    static create(req: Request, res: Response): Promise<void>;
    static delete(req: Request, res: Response): Promise<void>;
    static deallocate(req: Request, res: Response): Promise<void>;
}
