import { Request, Response } from 'express';
export interface TicketListFilters {
    search?: string;
    status?: string;
    priority?: string;
    category?: string;
}
export declare class AdminTicketsController {
    static list(req: Request, res: Response): Promise<void>;
    static getById(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    static update(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    static delete(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    static assign(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
