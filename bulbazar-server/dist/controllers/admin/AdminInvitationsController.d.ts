import { Request, Response } from 'express';
export interface InvitationListFilters {
    search?: string;
}
export declare class AdminInvitationsController {
    static list(req: Request, res: Response): Promise<void>;
    static create(req: Request, res: Response): Promise<void>;
    static delete(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
