"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupportController = void 0;
const TicketService_1 = require("../services/TicketService");
const BusinessError_1 = require("../errors/BusinessError");
const Utils_1 = require("../core/Utils");
const NotificationService_1 = require("../services/NotificationService");
const MailService_1 = require("../services/MailService");
class SupportController {
    static async handleContactMessage(req, res) {
        try {
            const request = req.body;
            // Validate required fields
            if (Utils_1.Utils.someIsNull(request.name, request.email, request.subject, request.message)) {
                res.status(400).json({
                    error: 'Title and description are required',
                    code: 'MISSING_REQUIRED_FIELDS'
                });
                return;
            }
            const ticketRequest = {
                email: request.email,
                title: request.subject,
                description: request.message,
                category: 'general',
                priority: 'medium',
            };
            const ticket = await TicketService_1.TicketService.createTicket(ticketRequest);
            MailService_1.MailService.sendContactUsResponseEmail(request.email);
            // send async
            NotificationService_1.NotificationService.notifyAdmins(NotificationService_1.AdminNotificationEvent.CONTACT_MESSAGE_RECEIVED, { email: request.email, message: request.message, subject: request.subject });
            res.status(201).send();
        }
        catch (error) {
            console.error('Error creating ticket:', error);
            if (error instanceof BusinessError_1.BusinessError) {
                res.status(503).json({
                    message: error.message,
                    code: error.code
                });
            }
            else {
                res.status(500).json({
                    message: error instanceof Error ? error.message : 'An error occurred',
                    code: 'INTERNAL_SERVER_ERROR'
                });
            }
        }
    }
    static async getUserTickets(req, res) {
        try {
            const principal = req.principal;
            const options = {
                page: parseInt(req.query.page) || 1,
                perPage: parseInt(req.query.perPage) || 10,
                status: req.query.status,
                priority: req.query.priority,
                category: req.query.category,
                search: req.query.search,
                sortBy: req.query.sortBy || 'createdAt',
                sortOrder: req.query.sortOrder || 'desc'
            };
            const result = await TicketService_1.TicketService.getUserTickets(principal._id?.toString() || '', options);
            res.json(result);
        }
        catch (error) {
            console.error('Error fetching user tickets:', error);
            res.status(500).json({
                message: error instanceof Error ? error.message : 'An error occurred',
                code: 'INTERNAL_SERVER_ERROR'
            });
        }
    }
    static async getTicketById(req, res) {
        try {
            const principal = req.principal;
            const ticketId = req.params.id;
            const ticket = await TicketService_1.TicketService.getTicketById(ticketId, principal._id?.toString() || '');
            if (!ticket) {
                res.status(404).json({
                    error: 'Ticket not found',
                    code: 'TICKET_NOT_FOUND'
                });
                return;
            }
            res.json(ticket);
        }
        catch (error) {
            console.error('Error fetching ticket:', error);
            res.status(500).json({
                message: error instanceof Error ? error.message : 'An error occurred',
                code: 'INTERNAL_SERVER_ERROR'
            });
        }
    }
    static async updateTicket(req, res) {
        try {
            const principal = req.principal;
            const ticketId = req.params.id;
            const updates = req.body;
            const ticket = await TicketService_1.TicketService.updateTicket(ticketId, principal._id?.toString() || '', updates);
            if (!ticket) {
                res.status(404).json({
                    error: 'Ticket not found',
                    code: 'TICKET_NOT_FOUND'
                });
                return;
            }
            res.json(ticket);
        }
        catch (error) {
            console.error('Error updating ticket:', error);
            res.status(500).json({
                message: error instanceof Error ? error.message : 'An error occurred',
                code: 'INTERNAL_SERVER_ERROR'
            });
        }
    }
    static async updateTicketStatus(req, res) {
        try {
            const principal = req.principal;
            const ticketId = req.params.id;
            const { status } = req.body;
            if (!status || !['open', 'in_progress', 'resolved', 'closed'].includes(status)) {
                res.status(400).json({
                    error: 'Valid status is required',
                    code: 'INVALID_STATUS'
                });
                return;
            }
            const ticket = await TicketService_1.TicketService.updateTicketStatus(ticketId, principal._id?.toString() || '', status);
            if (!ticket) {
                res.status(404).json({
                    error: 'Ticket not found',
                    code: 'TICKET_NOT_FOUND'
                });
                return;
            }
            res.json(ticket);
        }
        catch (error) {
            console.error('Error updating ticket status:', error);
            res.status(500).json({
                message: error instanceof Error ? error.message : 'An error occurred',
                code: 'INTERNAL_SERVER_ERROR'
            });
        }
    }
    static async deleteTicket(req, res) {
        try {
            const principal = req.principal;
            const ticketId = req.params.id;
            const deleted = await TicketService_1.TicketService.deleteTicket(ticketId, principal._id?.toString() || '');
            if (!deleted) {
                res.status(404).json({
                    error: 'Ticket not found',
                    code: 'TICKET_NOT_FOUND'
                });
                return;
            }
            res.status(204).send();
        }
        catch (error) {
            console.error('Error deleting ticket:', error);
            res.status(500).json({
                message: error instanceof Error ? error.message : 'An error occurred',
                code: 'INTERNAL_SERVER_ERROR'
            });
        }
    }
}
exports.SupportController = SupportController;
