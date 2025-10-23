"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminTicketsController = void 0;
const SecurityUtils_1 = require("../../core/SecurityUtils");
const TicketService_1 = require("../../services/TicketService");
const AdminUtils_1 = require("./AdminUtils");
class AdminTicketsController {
    static async list(req, res) {
        try {
            const options = AdminUtils_1.AdminUtils.extractSearchOptions(req);
            const result = await TicketService_1.TicketService.getAllTickets(options);
            const count = await TicketService_1.TicketService.countTickets(options);
            res.setHeader('Content-Range', count);
            console.log("tickets", result);
            res.json(result);
        }
        catch (error) {
            console.log("error", error);
            res.status(500).json({ error: error.message });
        }
    }
    static async getById(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const ticket = await TicketService_1.TicketService.getTicketByIdAdmin(req.params.id);
            if (!ticket) {
                return res.status(404).json({ error: 'Ticket not found' });
            }
            res.json(ticket);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    static async update(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const { title, description, status, priority, category, assignedTo, } = req.body;
            const updateData = {};
            if (title !== undefined)
                updateData.title = title;
            if (description !== undefined)
                updateData.description = description;
            if (status !== undefined)
                updateData.status = status;
            if (priority !== undefined)
                updateData.priority = priority;
            if (category !== undefined)
                updateData.category = category;
            if (assignedTo !== undefined)
                updateData.assignedTo = assignedTo;
            const ticket = await TicketService_1.TicketService.updateTicketAdmin(req.params.id, updateData);
            if (!ticket) {
                return res.status(404).json({ error: 'Ticket not found' });
            }
            res.json(ticket);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    static async delete(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const deleted = await TicketService_1.TicketService.deleteTicketAdmin(req.params.id);
            if (!deleted) {
                return res.status(404).json({ error: 'Ticket not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    static async assign(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const { assignedTo } = req.body;
            if (!assignedTo) {
                return res.status(400).json({ error: 'assignedTo is required' });
            }
            const ticket = await TicketService_1.TicketService.assignTicket(req.params.id, assignedTo);
            if (!ticket) {
                return res.status(404).json({ error: 'Ticket not found' });
            }
            res.json(ticket);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.AdminTicketsController = AdminTicketsController;
