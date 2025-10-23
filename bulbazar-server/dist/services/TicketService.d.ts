import { TicketListFilters } from '../controllers/admin/AdminTicketsController';
import { SearchOptions } from '../controllers/admin/model/SearchOptions';
import { ITicket } from '../models/Ticket';
export interface CreateTicketRequest {
    email: string;
    title: string;
    description: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    category?: 'technical' | 'billing' | 'feature_request' | 'bug_report' | 'general';
}
export interface TicketListOptions {
    page?: number;
    perPage?: number;
    status?: string;
    priority?: string;
    category?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
export declare class TicketService {
    static createTicket(request: CreateTicketRequest): Promise<ITicket>;
    static getUserTickets(userId: string, options?: TicketListOptions): Promise<{
        tickets: ITicket[];
        total: number;
    }>;
    static getTicketById(ticketId: string, userId: string): Promise<ITicket | null>;
    static updateTicket(ticketId: string, userId: string, updates: Partial<ITicket>): Promise<ITicket | null>;
    static updateTicketStatus(ticketId: string, userId: string, status: ITicket['status']): Promise<ITicket | null>;
    static deleteTicket(ticketId: string, userId: string): Promise<boolean>;
    static countTickets(options: SearchOptions<TicketListFilters>): Promise<number>;
    static getAllTickets(options: SearchOptions<TicketListFilters>): Promise<ITicket[]>;
    static getTicketByIdAdmin(ticketId: string): Promise<ITicket | null>;
    static assignTicket(ticketId: string, assignedToUserId: string): Promise<ITicket | null>;
    static updateTicketAdmin(ticketId: string, updates: Partial<ITicket>): Promise<ITicket | null>;
    static deleteTicketAdmin(ticketId: string): Promise<boolean>;
}
