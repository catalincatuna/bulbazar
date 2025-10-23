import { Request, Response } from 'express';
export interface ContactMessageRequest {
    name: string;
    email: string;
    subject: string;
    message: string;
}
export declare class SupportController {
    static handleContactMessage(req: Request, res: Response): Promise<void>;
    static getUserTickets(req: Request, res: Response): Promise<void>;
    static getTicketById(req: Request, res: Response): Promise<void>;
    static updateTicket(req: Request, res: Response): Promise<void>;
    static updateTicketStatus(req: Request, res: Response): Promise<void>;
    static deleteTicket(req: Request, res: Response): Promise<void>;
}
